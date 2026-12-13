import uuid

from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Boolean,
    ForeignKey
)

from app.database.connections import Base


class TransitPass(Base):

    __tablename__ = "transit_passes"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    pass_type = Column(String(50), nullable=False)

    start_date = Column(Date, nullable=False)

    expiry_date = Column(Date, nullable=False)

    qr_code = Column(
        String(100),
        unique=True,
        nullable=False,
        default=lambda: str(uuid.uuid4())
    )

    is_active = Column(Boolean, default=True, nullable=False)