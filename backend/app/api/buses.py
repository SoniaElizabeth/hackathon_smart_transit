from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.database.connections import SessionLocal
from app.models.bus import Bus

router = APIRouter(
    prefix="/buses",
    tags=["Bus Management"]
)


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Bus input schema
class BusCreate(BaseModel):
    bus_number: str
    registration_number: str
    bus_type: str
    capacity: int = Field(gt=0)


# Add a new bus
@router.post("/", status_code=201)
def create_bus(
    bus_data: BusCreate,
    db: Session = Depends(get_db)
):
    existing_bus = db.query(Bus).filter(
        (Bus.bus_number == bus_data.bus_number) |
        (Bus.registration_number == bus_data.registration_number)
    ).first()

    if existing_bus:
        raise HTTPException(
            status_code=409,
            detail="Bus already exists"
        )

    new_bus = Bus(
        bus_number=bus_data.bus_number,
        registration_number=bus_data.registration_number,
        bus_type=bus_data.bus_type,
        capacity=bus_data.capacity
    )

    db.add(new_bus)
    db.commit()
    db.refresh(new_bus)

    return {
        "message": "Bus created successfully",
        "bus_id": new_bus.id,
        "bus_number": new_bus.bus_number
    }


# Retrieve all buses
@router.get("/")
def get_buses(db: Session = Depends(get_db)):

    return db.query(Bus).filter(
        Bus.is_active == True
    ).all()


# Retrieve a particular bus
@router.get("/{bus_id}")
def get_bus(
    bus_id: int,
    db: Session = Depends(get_db)
):

    bus = db.query(Bus).filter(
        Bus.id == bus_id
    ).first()

    if not bus:
        raise HTTPException(
            status_code=404,
            detail="Bus not found"
        )

    return bus


# Update bus information
@router.put("/{bus_id}")
def update_bus(
    bus_id: int,
    bus_data: BusCreate,
    db: Session = Depends(get_db)
):

    bus = db.query(Bus).filter(
        Bus.id == bus_id
    ).first()

    if not bus:
        raise HTTPException(
            status_code=404,
            detail="Bus not found"
        )

    bus.bus_number = bus_data.bus_number
    bus.registration_number = bus_data.registration_number
    bus.bus_type = bus_data.bus_type
    bus.capacity = bus_data.capacity

    db.commit()
    db.refresh(bus)

    return {
        "message": "Bus updated successfully",
        "bus": bus
    }