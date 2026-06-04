from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone

from database import get_db
from models import Reading, Brew
from schemas import ReadingCreate, ReadingResponse

router = APIRouter(prefix="/api", tags=["readings"])


@router.get("/brews/{brew_id}/readings", response_model=List[ReadingResponse])
def list_readings(brew_id: int, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")
    readings = (
        db.query(Reading)
        .filter(Reading.brew_id == brew_id)
        .order_by(Reading.timestamp.desc())
        .all()
    )
    return readings


@router.post("/brews/{brew_id}/readings", response_model=ReadingResponse, status_code=201)
def create_reading(brew_id: int, reading_in: ReadingCreate, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")

    data = reading_in.model_dump(exclude_unset=True)
    if not data.get("timestamp"):
        data["timestamp"] = datetime.now(timezone.utc)
    data["brew_id"] = brew_id

    reading = Reading(**data)
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return reading


@router.delete("/readings/{reading_id}", status_code=204)
def delete_reading(reading_id: int, db: Session = Depends(get_db)):
    reading = db.query(Reading).filter(Reading.id == reading_id).first()
    if not reading:
        raise HTTPException(status_code=404, detail="Reading not found")
    db.delete(reading)
    db.commit()
    return None
