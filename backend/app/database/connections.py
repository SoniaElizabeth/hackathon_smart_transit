import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from pymongo import MongoClient
import redis
import pika

# Load environment variables from the project root
load_dotenv()

# --------------------------------
# 1. PostgreSQL Connection
# --------------------------------

DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(
    DATABASE_URL,
    connect_args={"connect_timeout": 5}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def check_postgres():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return True


# --------------------------------
# 2. MongoDB Connection
# --------------------------------

MONGODB_URL = os.getenv("MONGODB_URL")

mongo_client = MongoClient(
    MONGODB_URL,
    serverSelectionTimeoutMS=3000
)

mongo_database = mongo_client["smart_transit"]


def check_mongodb():
    mongo_client.admin.command("ping")
    return True


# --------------------------------
# 3. Redis Connection
# --------------------------------

REDIS_URL = os.getenv("REDIS_URL")

redis_client = redis.Redis.from_url(
    REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=3
)


def check_redis():
    redis_client.ping()
    return True


# --------------------------------
# 4. RabbitMQ Connection
# --------------------------------

RABBITMQ_URL = os.getenv("RABBITMQ_URL")


def check_rabbitmq():
    parameters = pika.URLParameters(RABBITMQ_URL)
    parameters.socket_timeout = 5

    connection = pika.BlockingConnection(parameters)
    connection.close()

    return True