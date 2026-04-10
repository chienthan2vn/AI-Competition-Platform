import pandas as pd
import io
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.submission import Submission, ModerationStatus
from app.models.user import User
from app.models.participation import Participation

class ExportService:
    @staticmethod
    def generate_competition_results(db: Session, competition_id: str, format: str = "csv"):
        # Fetch only COMPLETED and ACTIVE/FLAGGED submissions
        # Usually, for final results, we want the best score per user
        
        # Subquery for best score per user
        best_scores_subquery = (
            db.query(
                Submission.user_id,
                func.max(Submission.current_score).label("best_score")
            )
            .filter(
                Submission.competition_id == competition_id,
                Submission.moderation_status != ModerationStatus.DISQUALIFIED
            )
            .group_by(Submission.user_id)
            .subquery()
        )
        
        # Join with User and best submissions
        query = (
            db.query(
                User.id.label("user_id"),
                User.email,
                User.full_name,
                best_scores_subquery.c.best_score
            )
            .join(best_scores_subquery, User.id == best_scores_subquery.c.user_id)
            .order_by(best_scores_subquery.c.best_score.desc())
        )
        
        results = query.all()
        
        # Convert to DataFrame
        data = [
            {
                "Rank": i + 1,
                "User ID": r.user_id,
                "Full Name": r.full_name,
                "Email": r.email,
                "Best Score": r.best_score
            }
            for i, r in enumerate(results)
        ]
        
        df = pd.DataFrame(data)
        
        output = io.BytesIO()
        
        if format == "xlsx":
            with pd.ExcelWriter(output, engine='openpyxl') as writer:
                df.to_excel(writer, index=False, sheet_name='Leaderboard')
            content_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            extension = "xlsx"
        else:
            df.to_csv(output, index=False)
            content_type = "text/csv"
            extension = "csv"
            
        output.seek(0)
        return output, content_type, extension
