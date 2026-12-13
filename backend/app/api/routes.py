import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connections import SessionLocal, redis_client
from app.models.route import BusRoute

router = APIRouter(
    prefix="/routes",
    tags=["Bus Routes"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def format_route(route):
    return {
        "id": route.id,
        "route_code": route.route_code,
        "route_name": route.route_name,
        "origin": route.origin,
        "destination": route.destination,
        "estimated_duration_minutes": route.estimated_duration_minutes
    }


# GET ALL ROUTES WITH REDIS CACHING
@router.get("/")
def get_routes(db: Session = Depends(get_db)):

    cache_key = "all_bus_routes"

    cached_routes = redis_client.get(cache_key)

    if cached_routes:
        return {
            "source": "Redis Cache",
            "routes": json.loads(cached_routes)
        }

    routes = db.query(BusRoute).filter(
        BusRoute.is_active == True
    ).all()

    route_data = [
        format_route(route)
        for route in routes
    ]

    redis_client.set(
        cache_key,
        json.dumps(route_data),
        ex=300
    )

    return {
        "source": "PostgreSQL",
        "routes": route_data
    }


# SEARCH ROUTES
@router.get("/search/")
def search_routes(
    origin: str,
    destination: str,
    db: Session = Depends(get_db)
):

    routes = db.query(BusRoute).filter(
        BusRoute.origin.ilike(f"%{origin}%"),
        BusRoute.destination.ilike(f"%{destination}%"),
        BusRoute.is_active == True
    ).all()

    return [
        format_route(route)
        for route in routes
    ]


# GET A PARTICULAR ROUTE
@router.get("/{route_id}")
def get_route(
    route_id: int,
    db: Session = Depends(get_db)
):

    route = db.query(BusRoute).filter(
        BusRoute.id == route_id
    ).first()

    if not route:
        raise HTTPException(
            status_code=404,
            detail="Route not found"
        )

    return {
        **format_route(route),
        "stops": [
            {
                "stop_name": stop.stop_name,
                "stop_sequence": stop.stop_sequence,
                "latitude": stop.latitude,
                "longitude": stop.longitude
            }
            for stop in sorted(
                route.stops,
                key=lambda item: item.stop_sequence
            )
        ]
    }