from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.connections import Base


class ServiceAlert(Base):

    __tablename__ = "service_alerts"

    id = Column(Integer, primary_key=True, index=True)

    route_id = Column(
        Integer,
        ForeignKey("bus_routes.id"),
        nullable=True
    )

    title = Column(String(150), nullable=False)

    message = Column(String(500), nullable=False)

    severity = Column(
        String(30),
        default="Information",
        nullable=False
    )

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )