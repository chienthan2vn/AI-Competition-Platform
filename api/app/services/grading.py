import docker
import os
import json
import logging
from sqlalchemy.orm import Session
from app.models.submission import Submission, SubmissionStatus
from app.services.submission import SubmissionService
from app.schemas.submission import SubmissionUpdate
from app.core.websockets import manager
import asyncio

logger = logging.getLogger(__name__)

class GradingService:
    @staticmethod
    def run_grading(db: Session, submission_id: str):
        submission = SubmissionService.get_submission(db, submission_id)
        if not submission:
            logger.error(f"Submission {submission_id} not found")
            return
        
        # Update status to RUNNING
        SubmissionService.update_submission(db, submission_id, SubmissionUpdate(status=SubmissionStatus.RUNNING))
        SubmissionService.add_log(db, submission_id, "Starting grading container...", "system")
        
        # Notify via WebSocket
        asyncio.run(manager.send_personal_message({
            "type": "submission_update",
            "submission_id": submission_id,
            "status": SubmissionStatus.RUNNING,
            "message": "Grading started"
        }, submission.user_id))
        
        try:
            client = docker.from_env()
            
            # Host paths for mounting
            host_uploads_dir = os.getenv("HOST_UPLOADS_DIR")
            if not host_uploads_dir:
                 # Fallback for local dev if not using docker
                 host_uploads_dir = os.path.abspath("uploads")

            competition = submission.competition
            
            # Helper to get the physical host path
            # rel_path is like 'uploads/comp_id/...'
            def to_host_path(rel_path):
                # remove 'uploads/' prefix if present
                clean_path = rel_path.replace("uploads/", "")
                return os.path.join(host_uploads_dir, clean_path)

            # Mount internal runner
            # We mount the api/app/services/internal_runner.py to /scripts/runner.py
            host_project_root = os.path.dirname(os.path.dirname(host_uploads_dir))
            host_runner_path = os.path.join(host_project_root, "api", "app", "services", "internal_runner.py")

            volumes = {
                to_host_path(submission.zip_path): {'bind': '/submission/model.zip', 'mode': 'ro'},
                to_host_path(competition.dataset_path): {'bind': '/data/dataset.zip', 'mode': 'ro'},
                to_host_path(competition.metric_script_path): {'bind': '/scripts/score.py', 'mode': 'ro'},
                host_runner_path: {'bind': '/scripts/runner.py', 'mode': 'ro'}
            }
            
            SubmissionService.add_log(db, submission_id, "Provisioning container...", "system")
            
            container = client.containers.run(
                image="python:3.11-slim",
                command="python /scripts/runner.py",
                volumes=volumes,
                network_disabled=True,
                mem_limit="512m",
                cpu_quota=50000, 
                detach=True
            )
            
            SubmissionService.add_log(db, submission_id, f"Container started: {container.short_id}", "system")
            
            final_score = None
            # Stream logs
            for line in container.logs(stream=True, follow=True):
                log_content = line.decode('utf-8')
                # Try to parse score from JSON output
                if "{" in log_content and "}" in log_content:
                    try:
                        potential_json = log_content[log_content.find("{"):log_content.rfind("}")+1]
                        data = json.loads(potential_json)
                        if "score" in data:
                            final_score = float(data["score"])
                    except:
                        pass
                
                SubmissionService.add_log(db, submission_id, log_content.strip())
            
            # Wait for exit
            result = container.wait()
            exit_code = result.get("StatusCode", 0)
            
            container.remove()
            
            if exit_code == 0:
                SubmissionService.add_log(db, submission_id, "Grading completed successfully", "system")
                SubmissionService.update_submission(
                    db, 
                    submission_id, 
                    SubmissionUpdate(status=SubmissionStatus.COMPLETED, current_score=final_score)
                )
                
                asyncio.run(manager.send_personal_message({
                    "type": "submission_update",
                    "submission_id": submission_id,
                    "status": SubmissionStatus.COMPLETED,
                    "score": final_score,
                    "message": "Grading completed"
                }, submission.user_id))
            else:
                SubmissionService.add_log(db, submission_id, f"Grading failed with exit code {exit_code}", "stderr")
                SubmissionService.update_submission(db, submission_id, SubmissionUpdate(status=SubmissionStatus.FAILED))
                
                asyncio.run(manager.send_personal_message({
                    "type": "submission_update",
                    "submission_id": submission_id,
                    "status": SubmissionStatus.FAILED,
                    "message": f"Grading failed with exit code {exit_code}"
                }, submission.user_id))

        except Exception as e:
            logger.error(f"Grading error: {str(e)}")
            SubmissionService.add_log(db, submission_id, f"Error: {str(e)}", "stderr")
            SubmissionService.update_submission(db, submission_id, SubmissionUpdate(status=SubmissionStatus.FAILED))
