from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from database import get_db
from models import Brew, Reading, ISpindelDevice, ExpenseItem
from schemas import ExportResponse

router = APIRouter(prefix="/api/export", tags=["export"])


@router.get("/json")
def export_json(db: Session = Depends(get_db)):
    brews = db.query(Brew).all()
    readings = db.query(Reading).all()
    devices = db.query(ISpindelDevice).all()
    expenses = db.query(ExpenseItem).all()

    def serialize_brew(b):
        return {
            "id": b.id,
            "name": b.name,
            "type": b.type,
            "status": b.status,
            "start_date": b.start_date.isoformat() if b.start_date else None,
            "expected_fermentation_days_min": b.expected_fermentation_days_min,
            "expected_fermentation_days_max": b.expected_fermentation_days_max,
            "expected_check_date": b.expected_check_date.isoformat() if b.expected_check_date else None,
            "starting_gravity": b.starting_gravity,
            "final_gravity": b.final_gravity,
            "calculated_abv": b.calculated_abv,
            "yeast_used": b.yeast_used,
            "yeast_nutrients_used": b.yeast_nutrients_used,
            "base_liquid_used": b.base_liquid_used,
            "amount_of_liquid": b.amount_of_liquid,
            "amount_unit": b.amount_unit,
            "fermentation_temperature": b.fermentation_temperature,
            "batch_number": b.batch_number,
            "bottling_date": b.bottling_date.isoformat() if b.bottling_date else None,
            "rating": b.rating,
            "tasting_notes": b.tasting_notes,
            "general_notes": b.general_notes,
            "created_at": b.created_at.isoformat() if b.created_at else None,
            "updated_at": b.updated_at.isoformat() if b.updated_at else None,
        }

    def serialize_reading(r):
        return {
            "id": r.id,
            "brew_id": r.brew_id,
            "device_id": r.device_id,
            "source": r.source,
            "timestamp": r.timestamp.isoformat() if r.timestamp else None,
            "gravity": r.gravity,
            "temperature": r.temperature,
            "temperature_unit": r.temperature_unit,
            "battery_voltage": r.battery_voltage,
            "angle": r.angle,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }

    def serialize_device(d):
        return {
            "id": d.id,
            "device_name": d.device_name,
            "device_identifier": d.device_identifier,
            "linked_brew_id": d.linked_brew_id,
            "last_seen": d.last_seen.isoformat() if d.last_seen else None,
            "latest_gravity": d.latest_gravity,
            "latest_temperature": d.latest_temperature,
            "latest_battery_voltage": d.latest_battery_voltage,
            "created_at": d.created_at.isoformat() if d.created_at else None,
            "updated_at": d.updated_at.isoformat() if d.updated_at else None,
        }

    def serialize_expense(e):
        return {
            "id": e.id,
            "brew_id": e.brew_id,
            "name": e.name,
            "price": e.price,
            "created_at": e.created_at.isoformat() if e.created_at else None,
        }

    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "brews": [serialize_brew(b) for b in brews],
        "readings": [serialize_reading(r) for r in readings],
        "devices": [serialize_device(d) for d in devices],
        "expenses": [serialize_expense(e) for e in expenses],
    }
