# Import all the models, so that Base has them before being
# imported by Alembic
from app.db.base_class import Base  # noqa
from app.models.user import User  # noqa
from app.models.competition import Competition  # noqa
from app.models.participation import Participation  # noqa
from app.models.submission import Submission  # noqa
from app.models.log import SubmissionLog  # noqa
from app.models.leaderboard import Leaderboard  # noqa
from app.models.audit import AuditLog  # noqa

