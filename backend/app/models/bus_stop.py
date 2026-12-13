from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship

from app.database.connections import Base


class BusStop(Base):
    __tablename__ = "bus_stops"

    id = Column(Integer, primary_key=True, index=True)

    route_id = Column(
        Integer,
        ForeignKey("bus_routes.id"),
        nullable=False
    )

    stop_name = Column(String(100), nullable=False)

    stop_sequence = Column(Integer, nullable=False)

    latitude = Column(Float, nullable=True)

    longitude = Column(Float, nullable=True)

    route = relationship(
        "BusRoute",
        back_populates="stops"
    )