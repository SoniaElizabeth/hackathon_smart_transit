from datetime import time

from app.database.connections import Base, engine, SessionLocal

from app.models.user import User
from app.models.bus import Bus
from app.models.route import BusRoute
from app.models.bus_stop import BusStop
from app.models.schedule import BusSchedule


# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:

    # --------------------------------
    # ADD DEMONSTRATION BUSES
    # --------------------------------

    bus_data = [
        {
            "bus_number": "DEMO-101",
            "registration_number": "KL01DEMO101",
            "bus_type": "Fast Passenger",
            "capacity": 50
        },
        {
            "bus_number": "DEMO-102",
            "registration_number": "KL01DEMO102",
            "bus_type": "Super Fast",
            "capacity": 45
        }
    ]

    for item in bus_data:
        existing = db.query(Bus).filter(
            Bus.bus_number == item["bus_number"]
        ).first()

        if not existing:
            db.add(Bus(**item))

    db.commit()

    # --------------------------------
    # ADD DEMONSTRATION ROUTES
    # --------------------------------

    route_data = [
        {
            "route_code": "TVM-CITY-01",
            "route_name": "Thiruvananthapuram City",
            "origin": "East Fort",
            "destination": "Technopark",
            "estimated_duration_minutes": 55,
            "stops": [
                ("East Fort", 1, 8.4875, 76.9525),
                ("Pattom", 2, 8.5140, 76.9560),
                ("Kesavadasapuram", 3, 8.5300, 76.9510),
                ("Kazhakkoottam", 4, 8.5690, 76.8750),
                ("Technopark", 5, 8.5570, 76.8810)
            ]
        },
        {
            "route_code": "TVM-KLM-01",
            "route_name": "Thiruvananthapuram to Kollam",
            "origin": "Thiruvananthapuram",
            "destination": "Kollam",
            "estimated_duration_minutes": 150,
            "stops": [
                ("East Fort", 1, 8.4875, 76.9525),
                ("Kazhakkoottam", 2, 8.5690, 76.8750),
                ("Attingal", 3, 8.6960, 76.8150),
                ("Kallambalam", 4, 8.7530, 76.7540),
                ("Kollam", 5, 8.8930, 76.6140)
            ]
        }
    ]

    for item in route_data:

        route = db.query(BusRoute).filter(
            BusRoute.route_code == item["route_code"]
        ).first()

        if not route:
            route = BusRoute(
                route_code=item["route_code"],
                route_name=item["route_name"],
                origin=item["origin"],
                destination=item["destination"],
                estimated_duration_minutes=item[
                    "estimated_duration_minutes"
                ]
            )

            db.add(route)
            db.commit()
            db.refresh(route)

        if not route.stops:
            for stop in item["stops"]:
                db.add(
                    BusStop(
                        route_id=route.id,
                        stop_name=stop[0],
                        stop_sequence=stop[1],
                        latitude=stop[2],
                        longitude=stop[3]
                    )
                )

            db.commit()

    # --------------------------------
    # ADD DEMONSTRATION SCHEDULES
    # --------------------------------

    buses = db.query(Bus).filter(
        Bus.bus_number.in_(["DEMO-101", "DEMO-102"])
    ).all()

    routes = db.query(BusRoute).filter(
        BusRoute.route_code.in_(
            ["TVM-CITY-01", "TVM-KLM-01"]
        )
    ).all()

    for bus in buses:
        for route in routes:

            existing_schedule = db.query(BusSchedule).filter(
                BusSchedule.bus_id == bus.id,
                BusSchedule.route_id == route.id
            ).first()

            if not existing_schedule:

                if route.route_code == "TVM-CITY-01":
                    departure = time(8, 0)
                    arrival = time(8, 55)
                else:
                    departure = time(9, 0)
                    arrival = time(11, 30)

                schedule = BusSchedule(
                    bus_id=bus.id,
                    route_id=route.id,
                    departure_time=departure,
                    arrival_time=arrival,
                    operating_days="Daily"
                )

                db.add(schedule)

    db.commit()

    print("Demonstration data added successfully!")

    print("Buses:", db.query(Bus).count())
    print("Routes:", db.query(BusRoute).count())
    print("Stops:", db.query(BusStop).count())
    print("Schedules:", db.query(BusSchedule).count())

finally:
    db.close()