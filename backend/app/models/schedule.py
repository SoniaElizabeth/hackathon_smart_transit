from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Time
from sqlalchemy.orm import relationship

from app.database.connections import Base


class BusSchedule(Base):
    __tablename__ = "bus_schedules"

    id = Column(Integer, primary_key=True, index=True)

    bus_id = Column(
        Integer,
        ForeignKey("buses.id"),
        nullable=False
    )

    route_id = Column(
        Integer,
        ForeignKey("bus_routes.id"),
        nullable=False
    )

    departure_time = Column(Time, nullable=False)

    arrival_time = Column(Time, nullable=False)

    operating_days = Column(
        String(100),
        nullable=False,
        default="Daily"
    )

    is_active = Column(Boolean, default=True, nullable=False)