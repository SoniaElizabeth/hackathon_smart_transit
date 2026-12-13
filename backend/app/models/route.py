from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.orm import relationship

from app.database.connections import Base


class BusRoute(Base):
    __tablename__ = "bus_routes"

    id = Column(Integer, primary_key=True, index=True)

    route_code = Column(String(30), unique=True, nullable=False)

    route_name = Column(String(150), nullable=False)

    origin = Column(String(100), nullable=False)

    destination = Column(String(100), nullable=False)

    estimated_duration_minutes = Column(Integer, nullable=False)

    is_active = Column(Boolean, default=True, nullable=False)

    stops = relationship(
        "BusStop",
        back_populates="route",
        cascade="all, delete-orphan"
    )