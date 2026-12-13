from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import time

from app.database.connections import SessionLocal
from app.models.schedule import BusSchedule
from app.models.bus import Bus
from app.models.route import BusRoute

router = APIRouter(
    prefix="/schedules",
    tags=["Bus Schedules"]
)


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Schedule input schema
class ScheduleCreate(BaseModel):
    bus_id: int
    route_id: int
    departure_time: time
    arrival_time: time
    operating_days: str = "Daily"


# Create a new schedule
@router.post("/", status_code=201)
def create_schedule(
    schedule_data: ScheduleCreate,
    db: Session = Depends(get_db)
):

    bus = db.query(Bus).filter(
        Bus.id == schedule_data.bus_id
    ).first()

    route = db.query(BusRoute).filter(
        BusRoute.id == schedule_data.route_id
    ).first()

    if not bus:
        raise HTTPException(
            status_code=404,
            detail="Bus not found"
        )

    if not route:
        raise HTTPException(
            status_code=404,
            detail="Route not found"
        )

    new_schedule = BusSchedule(
        bus_id=schedule_data.bus_id,
        route_id=schedule_data.route_id,
        departure_time=schedule_data.departure_time,
        arrival_time=schedule_data.arrival_time,
        operating_days=schedule_data.operating_days
    )

    db.add(new_schedule)
    db.commit()
    db.refresh(new_schedule)

    return {
        "message": "Schedule created successfully",
        "schedule_id": new_schedule.id
    }


# Retrieve all active schedules
@router.get("/")
def get_schedules(db: Session = Depends(get_db)):

    schedules = db.query(BusSchedule).filter(
        BusSchedule.is_active == True
    ).all()

    return schedules


# Retrieve schedules for a particular route
@router.get("/route/{route_id}")
def get_route_schedules(
    route_id: int,
    db: Session = Depends(get_db)
):

    schedules = db.query(BusSchedule).filter(
        BusSchedule.route_id == route_id,
        BusSchedule.is_active == True
    ).all()

    return schedules