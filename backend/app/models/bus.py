from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from app.database.connections import Base


class Bus(Base):
    __tablename__ = "buses"

    id = Column(Integer, primary_key=True, index=True)

    bus_number = Column(String(30), unique=True, nullable=False)

    registration_number = Column(
        String(30),
        unique=True,
        nullable=False
    )

    bus_type = Column(String(50), nullable=False)

    capacity = Column(Integer, nullable=False)

    is_active = Column(Boolean, default=True, nullable=False)