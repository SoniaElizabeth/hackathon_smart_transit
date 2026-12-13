from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

# Database connections
from app.database.connections import (
    check_postgres,
    check_mongodb,
    check_redis,
    check_rabbitmq,
    Base,
    engine
)

# Database models
from app.models.user import User
from app.models.bus import Bus
from app.models.route import BusRoute
from app.models.bus_stop import BusStop
from app.models.schedule import BusSchedule
from app.models.transit_pass import TransitPass
from app.models.service_alert import ServiceAlert

# API routers
from app.api.auth import router as auth_router
from app.api.routes import router as routes_router
from app.api.buses import router as buses_router
from app.api.schedules import router as schedules_router
from app.api.tracking import router as tracking_router
from app.api.passes import router as passes_router
from app.api.alerts import router as alerts_router


# --------------------------------
# FASTAPI APPLICATION
# --------------------------------

app = FastAPI(
    title="Smart Transit API",
    description="Backend for the Smart Transit Application",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:19006",
        "http://127.0.0.1:19006",
    ],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------
# REGISTER API ROUTERS
# --------------------------------

app.include_router(auth_router)
app.include_router(routes_router)
app.include_router(buses_router)
app.include_router(schedules_router)
app.include_router(tracking_router)
app.include_router(passes_router)
app.include_router(alerts_router)

# --------------------------------
# SERVE QR CODE IMAGES
# --------------------------------

QR_DIRECTORY = Path("backend/static/qr")
QR_DIRECTORY.mkdir(parents=True, exist_ok=True)

app.mount(
    "/static",
    StaticFiles(directory="backend/static"),
    name="static"
)


# --------------------------------
# CREATE DATABASE TABLES
# --------------------------------

Base.metadata.create_all(bind=engine)


# --------------------------------
# HOME ENDPOINT
# --------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Smart Transit API",
        "status": "running"
    }


# --------------------------------
# GENERAL HEALTH CHECK
# --------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# --------------------------------
# DATABASE SERVICES HEALTH CHECK
# --------------------------------

@app.get("/health/services")
def services_health_check():

    services = {
        "postgresql": check_postgres,
        "mongodb": check_mongodb,
        "redis": check_redis,
        "rabbitmq": check_rabbitmq
    }

    results = {}

    for service_name, check_function in services.items():

        try:
            check_function()
            results[service_name] = "connected"

        except Exception as error:
            results[service_name] = f"disconnected: {str(error)}"

    all_connected = all(
        status == "connected"
        for status in results.values()
    )

    return {
        "overall_status": "healthy" if all_connected else "degraded",
        "services": results
    }