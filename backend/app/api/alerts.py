from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.database.connections import SessionLocal

from app.models.service_alert import ServiceAlert
from app.models.route import BusRoute

from app.events.publisher import publish_alert


router = APIRouter(
    prefix="/alerts",
    tags=["Service Alerts"]
)


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


class AlertCreate(BaseModel):

    route_id: int | None = None

    title: str = Field(min_length=3, max_length=150)

    message: str = Field(min_length=5, max_length=500)

    severity: str = "Information"


@router.post("/", status_code=201)
def create_alert(
    alert_data: AlertCreate,
    db: Session = Depends(get_db)
):

    if alert_data.severity not in [
        "Information",
        "Warning",
        "Critical"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid alert severity"
        )

    if alert_data.route_id is not None:

        route = db.query(BusRoute).filter(
            BusRoute.id == alert_data.route_id
        ).first()

        if not route:
            raise HTTPException(
                status_code=404,
                detail="Route not found"
            )

    alert = ServiceAlert(
        route_id=alert_data.route_id,
        title=alert_data.title,
        message=alert_data.message,
        severity=alert_data.severity
    )

    db.add(alert)
    db.commit()
    db.refresh(alert)

    alert_message = {
        "alert_id": alert.id,
        "route_id": alert.route_id,
        "title": alert.title,
        "message": alert.message,
        "severity": alert.severity
    }

    published = publish_alert(alert_message)

    return {
        "message": "Service alert created",
        "alert_id": alert.id,
        "rabbitmq_published": published
    }


@router.get("/")
def get_alerts(db: Session = Depends(get_db)):

    return db.query(ServiceAlert).filter(
        ServiceAlert.is_active == True
    ).order_by(
        ServiceAlert.created_at.desc()
    ).all()