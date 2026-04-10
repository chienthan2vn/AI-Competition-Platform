from sqlalchemy.orm import Session
from sqlalchemy import func, desc, asc
from app.models.submission import Submission, SubmissionStatus
from typing import List, Dict, Any

class ScoreService:
    @staticmethod
    def calculate_leaderboard(db: Session, competition_id: str, mode: str = "best", score_type: str = "public") -> List[Dict[str, Any]]:
        # Map score_type to model column
        score_col = Submission.public_score if score_type == "public" else Submission.private_score
        
        # Mode "best" vs "latest"
        # We need to get the "ranking" submission for each user.
        
        # Subquery to get either the max score or max created_at per user
        if mode == "best":
            # For each user, find their highest score
            # If multiple have same highest score, we want the earliest one (tie-breaker)
            
            # Using window function for efficiency
            subquery = (
                db.query(
                    Submission,
                    func.rank().over(
                        partition_by=Submission.user_id,
                        order_by=[desc(score_col), asc(Submission.created_at)]
                    ).label("user_rank")
                )
                .filter(
                    Submission.competition_id == competition_id,
                    Submission.status == SubmissionStatus.COMPLETED,
                    score_col.isnot(None)
                )
                .subquery()
            )
        else:
            # Mode "latest"
            subquery = (
                db.query(
                    Submission,
                    func.rank().over(
                        partition_by=Submission.user_id,
                        order_by=desc(Submission.created_at)
                    ).label("user_rank")
                )
                .filter(
                    Submission.competition_id == competition_id,
                    Submission.status == SubmissionStatus.COMPLETED,
                    score_col.isnot(None)
                )
                .subquery()
            )

        # Filter for the top submission for each user (user_rank = 1)
        # Then rank these against each other
        results = (
            db.query(
                subquery,
                db.query(func.count(Submission.id))
                .filter(Submission.user_id == subquery.c.user_id, Submission.competition_id == competition_id, Submission.status == SubmissionStatus.COMPLETED)
                .correlate(subquery)
                .scalar_subquery()
                .label("submission_count")
            )
            .filter(subquery.c.user_rank == 1)
            .order_by(desc(getattr(subquery.c, f"{score_type}_score")), asc(subquery.c.created_at))
            .all()
        )

        leaderboard = []
        for i, row in enumerate(results):
            leaderboard.append({
                "rank": i + 1,
                "user_id": row.user_id,
                "score": getattr(row, f"{score_type}_score"),
                "submission_id": row.id,
                "created_at": row.created_at,
                "submission_count": row.submission_count
            })
            
        return leaderboard
