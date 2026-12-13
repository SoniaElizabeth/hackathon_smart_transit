import json
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database.connections import redis_client


router = APIRouter(
    prefix="/tracking",
    tags=["Live Bus Tracking"]
)


# GPS location input
class LocationUpdate(BaseModel):

    latitude: float = Field(ge=-90, le=90)

    longitude: float = Field(ge=-180, le=180)

    speed: float = Field(default=0, ge=0)


# --------------------------------
# UPDATE BUS LOCATION
# --------------------------------

@router.post("/{bus_id}")
def update_bus_location(
    bus_id: int,
    location: LocationUpdate
):

    location_data = {
        "bus_id": bus_id,
        "latitude": location.latitude,
        "longitude": location.longitude,
        "speed": location.speed,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }

    redis_key = f"bus:location:{bus_id}"

    redis_client.set(
        redis_key,
        json.dumps(location_data),
        ex=3600
    )

    return {
        "message": "Bus location updated successfully",
        "location": location_data
    }


# --------------------------------
# GET LATEST BUS LOCATION
# --------------------------------

@router.get("/{bus_id}")
def get_bus_location(bus_id: int):

    redis_key = f"bus:location:{bus_id}"

    location = redis_client.get(redis_key)

    if not location:

        raise HTTPException(
            status_code=404,
            detail="Bus location not available"
        )

    return json.loads(location)