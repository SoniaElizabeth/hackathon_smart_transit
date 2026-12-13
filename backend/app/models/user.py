from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.sql import func

from app.database.connections import Base


class User(Base):
    __tablename__ = "users"

    # Unique ID for every user
    id = Column(Integer, primary_key=True, index=True)

    # User details
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)

    # Store the hashed password, never the original password
    hashed_password = Column(String(255), nullable=False)

    # Account status
    is_active = Column(Boolean, default=True, nullable=False)

    # Account creation date and time
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )