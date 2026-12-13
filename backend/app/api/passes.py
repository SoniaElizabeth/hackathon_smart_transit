import os
from pathlib import Path
from datetime import date
from uuid import uuid4

import qrcode

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.connections import SessionLocal
from app.models.transit_pass import TransitPass
from app.models.user import User
from app.api.auth import get_current_user


router = APIRouter(
    prefix="/passes",
    tags=["Digital Transit Pass"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class PassCreate(BaseModel):
    pass_type: str
    start_date: date
    expiry_date: date


@router.post("/", status_code=201)
def create_pass(
    pass_data: PassCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if pass_data.expiry_date < pass_data.start_date:
        raise HTTPException(
            status_code=400,
            detail="Expiry date cannot be before start date"
        )

    if pass_data.pass_type not in [
        "Daily",
        "Weekly",
        "Monthly"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid pass type"
        )

    qr_token = str(uuid4())

    new_pass = TransitPass(
        user_id=current_user.id,
        pass_type=pass_data.pass_type,
        start_date=pass_data.start_date,
        expiry_date=pass_data.expiry_date,
        qr_code=qr_token
    )

    db.add(new_pass)
    db.commit()
    db.refresh(new_pass)

    # Generate QR image
    qr_folder = Path("backend/static/qr")
    qr_folder.mkdir(parents=True, exist_ok=True)

    qr_image = qrcode.make(qr_token)

    qr_image.save(
        qr_folder / f"pass_{new_pass.id}.png"
    )

    return {
        "message": "Transit pass created successfully",
        "pass_id": new_pass.id,
        "pass_type": new_pass.pass_type,
        "qr_code": qr_token,
        "qr_image": f"/static/qr/pass_{new_pass.id}.png",
        "start_date": new_pass.start_date,
        "expiry_date": new_pass.expiry_date
    }


@router.get("/")
def get_my_passes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return db.query(TransitPass).filter(
        TransitPass.user_id == current_user.id
    ).all()


@router.get("/{pass_id}")
def get_pass(
    pass_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    transit_pass = db.query(TransitPass).filter(
        TransitPass.id == pass_id,
        TransitPass.user_id == current_user.id
    ).first()

    if not transit_pass:
        raise HTTPException(
            status_code=404,
            detail="Transit pass not found"
        )

    return transit_pass