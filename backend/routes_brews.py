from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime, timezone, timedelta

from database import get_db
from models import Brew, Reading, ISpindelDevice, ExpenseItem
from schemas import BrewCreate, BrewUpdate, BrewResponse

router = APIRouter(prefix="/api/brews", tags=["brews"])


def calculate_abv(og: float, fg: float) -> float:
    return round((og - fg) * 131.25, 2)


def get_reminder_status(brew: Brew) -> Optional[str]:
    if brew.status not in ("Fermenting", "Conditioning"):
        return None
    if not brew.expected_check_date:
        return None
    now = datetime.utcnow()
    check_date = brew.expected_check_date.replace(tzinfo=None) if brew.expected_check_date.tzinfo else brew.expected_check_date
    if brew.last_checked_at:
        last_checked = brew.last_checked_at.replace(tzinfo=None) if brew.last_checked_at.tzinfo else brew.last_checked_at
        if last_checked >= check_date:
            return "Checked"
    if check_date.date() == now.date():
        return "Due today"
    if check_date < now:
        return "Overdue"
    return "Not due"


def get_days_fermenting(brew: Brew) -> Optional[int]:
    if not brew.start_date:
        return None
    if brew.status in ("Planned",):
        return None
    now = datetime.utcnow()
    start = brew.start_date.replace(tzinfo=None) if brew.start_date.tzinfo else brew.start_date
    delta = now - start
    return max(0, delta.days)


def enrich_brew_response(brew: Brew, db: Session) -> dict:
    latest_reading = (
        db.query(Reading)
        .filter(Reading.brew_id == brew.id)
        .order_by(Reading.timestamp.desc())
        .first()
    )
    device = db.query(ISpindelDevice).filter(ISpindelDevice.linked_brew_id == brew.id).first()

    latest_gravity = latest_reading.gravity if latest_reading else None
    latest_temperature = latest_reading.temperature if latest_reading else None

    if device:
        latest_gravity = device.latest_gravity or latest_gravity
        latest_temperature = device.latest_temperature or latest_temperature

    # Final ABV (OG vs FG)
    abv = None
    if brew.starting_gravity and brew.final_gravity:
        abv = calculate_abv(brew.starting_gravity, brew.final_gravity)

    # Current ABV (OG vs latest gravity reading)
    current_abv = None
    if brew.starting_gravity and latest_gravity and latest_gravity < brew.starting_gravity:
        current_abv = calculate_abv(brew.starting_gravity, latest_gravity)

    # Expenses
    expenses = db.query(ExpenseItem).filter(ExpenseItem.brew_id == brew.id).all()
    total_expenses = round(sum(e.price for e in expenses), 2) if expenses else None
    per_liter_price = None
    if total_expenses and brew.amount_of_liquid and brew.amount_of_liquid > 0:
        per_liter_price = round(total_expenses / brew.amount_of_liquid, 2)

    data = {
        "id": brew.id,
        "name": brew.name,
        "type": brew.type,
        "status": brew.status,
        "start_date": brew.start_date,
        "expected_fermentation_days_min": brew.expected_fermentation_days_min,
        "expected_fermentation_days_max": brew.expected_fermentation_days_max,
        "expected_check_date": brew.expected_check_date,
        "last_checked_at": brew.last_checked_at,
        "starting_gravity": brew.starting_gravity,
        "final_gravity": brew.final_gravity,
        "target_abv": brew.target_abv,
        "calculated_abv": abv,
        "current_abv": current_abv,
        "yeast_used": brew.yeast_used,
        "yeast_nutrients_used": brew.yeast_nutrients_used,
        "base_liquid_used": brew.base_liquid_used,
        "amount_of_liquid": brew.amount_of_liquid,
        "amount_unit": brew.amount_unit,
        "fermentation_temperature": brew.fermentation_temperature,
        "batch_number": brew.batch_number,
        "bottling_date": brew.bottling_date,
        "rating": brew.rating,
        "tasting_notes": brew.tasting_notes,
        "general_notes": brew.general_notes,
        "latest_gravity": latest_gravity,
        "latest_temperature": latest_temperature,
        "ispindel_linked": device is not None,
        "reminder_status": get_reminder_status(brew),
        "days_fermenting": get_days_fermenting(brew),
        "total_expenses": total_expenses,
        "per_liter_price": per_liter_price,
        "created_at": brew.created_at,
        "updated_at": brew.updated_at,
    }
    return data


@router.get("", response_model=List[BrewResponse])
def list_brews(
    status: Optional[str] = Query(None),
    brew_type: Optional[str] = Query(None, alias="type"),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Brew)
    if status:
        query = query.filter(Brew.status == status)
    if brew_type:
        query = query.filter(Brew.type == brew_type)
    if search:
        query = query.filter(Brew.name.ilike(f"%{search}%"))
    brews = query.order_by(Brew.updated_at.desc()).all()
    return [enrich_brew_response(b, db) for b in brews]


@router.post("", response_model=BrewResponse, status_code=201)
def create_brew(brew_in: BrewCreate, db: Session = Depends(get_db)):
    data = brew_in.model_dump(exclude_unset=True)

    # Calculate expected_check_date
    if data.get("start_date") and data.get("expected_fermentation_days_min"):
        data["expected_check_date"] = data["start_date"] + timedelta(
            days=data["expected_fermentation_days_min"]
        )

    # Calculate ABV
    if data.get("starting_gravity") and data.get("final_gravity"):
        data["calculated_abv"] = calculate_abv(data["starting_gravity"], data["final_gravity"])

    brew = Brew(**data)
    db.add(brew)
    db.commit()
    db.refresh(brew)
    return enrich_brew_response(brew, db)


@router.get("/{brew_id}", response_model=BrewResponse)
def get_brew(brew_id: int, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")
    return enrich_brew_response(brew, db)


@router.put("/{brew_id}", response_model=BrewResponse)
def update_brew(brew_id: int, brew_in: BrewUpdate, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")

    data = brew_in.model_dump(exclude_unset=True)

    for key, value in data.items():
        setattr(brew, key, value)

    # Recalculate expected_check_date
    if brew.start_date and brew.expected_fermentation_days_min:
        brew.expected_check_date = brew.start_date + timedelta(
            days=brew.expected_fermentation_days_min
        )

    # Recalculate ABV
    if brew.starting_gravity and brew.final_gravity:
        brew.calculated_abv = calculate_abv(brew.starting_gravity, brew.final_gravity)

    brew.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(brew)
    return enrich_brew_response(brew, db)


@router.delete("/{brew_id}", status_code=204)
def delete_brew(brew_id: int, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")
    db.delete(brew)
    db.commit()
    return None


@router.post("/{brew_id}/mark-checked", response_model=BrewResponse)
def mark_brew_checked(brew_id: int, db: Session = Depends(get_db)):
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew:
        raise HTTPException(status_code=404, detail="Brew not found")
    brew.last_checked_at = datetime.now(timezone.utc)
    brew.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(brew)
    return enrich_brew_response(brew, db)
