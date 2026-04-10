import pytest
from app.db.session import SessionLocal

@pytest.fixture(scope="session")
def db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
