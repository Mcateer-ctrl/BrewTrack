from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timezone, timedelta
import logging

from database import get_db
from models import ISpindelDevice, Reading, Brew, NotificationLog
from schemas import ISpindelPayload, ISpindelDeviceResponse, ISpindelDeviceUpdate
from notifications import send_discord_notification, send_telegram_notification
from config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/ispindel", tags=["ispindel"])

GRAVITY_TOLERANCE = 0.001  # Readings within 0.001 are considered "the same"
STABLE_READING_COUNT = 5  # Number of consecutive readings required to consider gravity stable


async def check_stable_gravity(brew_id: int, db: Session):
    """Check if the last N consecutive readings have stable gravity. If so, notify."""
    brew = db.query(Brew).filter(Brew.id == brew_id).first()
    if not brew or brew.status not in ("Fermenting", "Conditioning"):
        return

    # Get the last N readings for this brew
    readings = (
        db.query(Reading)
        .filter(
            Reading.brew_id == brew_id,
            Reading.gravity.isnot(None),
        )
        .order_by(Reading.timestamp.desc())
        .limit(STABLE_READING_COUNT)
        .all()
    )

    if len(readings) < STABLE_READING_COUNT:
        return

    gravities = [r.gravity for r in readings if r.gravity is not None]
    if len(gravities) < STABLE_READING_COUNT:
        return

    min_g = min(gravities)
    max_g = max(gravities)

    if (max_g - min_g) > GRAVITY_TOLERANCE:
        return  # Still changing

    # Check if we already sent a stable-gravity notification for this brew today
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    existing = (
        db.query(NotificationLog)
        .filter(
            NotificationLog.brew_id == brew_id,
            NotificationLog.notification_type == "stable_gravity",
            NotificationLog.sent_at >= today_start,
        )
        .first()
    )
    if existing:
        return

    # Build and send notification
    avg_gravity = round(sum(gravities) / len(gravities), 3)
    current_abv = ""
    if brew.starting_gravity:
        abv = round((brew.starting_gravity - avg_gravity) * 131.25, 1)
        current_abv = f"\nCurrent ABV: {abv}%"

    message = (
        f"🍺 Fermentation Complete!\n\n"
        f'"{brew.name}" has had a stable gravity of {avg_gravity:.3f} for the last {STABLE_READING_COUNT} readings.\n'
        f"This brew is likely ready to rack or bottle.{current_abv}\n\n"
        f"Status: {brew.status}\n"
        f"Started: {brew.start_date.strftime('%Y-%m-%d') if brew.start_date else 'N/A'}"
    )

    logger.info(f"Stable gravity detected for brew '{brew.name}' at {avg_gravity:.3f} ({STABLE_READING_COUNT} readings)")

    if settings.discord_webhook_url:
        success = await send_discord_notification(message)
        log = NotificationLog(
            brew_id=brew_id,
            notification_type="stable_gravity",
            channel="discord",
            message=message,
            status="sent" if success else "failed",
        )
        db.add(log)

    if settings.telegram_bot_token and settings.telegram_chat_id:
        success = await send_telegram_notification(message)
        log = NotificationLog(
            brew_id=brew_id,
            notification_type="stable_gravity",
            channel="telegram",
            message=message,
            status="sent" if success else "failed",
        )
        db.add(log)

    db.commit()


@router.post("")
@router.post("/")
async def receive_ispindel_data(request: Request, db: Session = Depends(get_db)):
    """Receive data from an iSpindel device."""
    try:
        raw = await request.json()
    except Exception as e:
        body = await request.body()
        logger.error(f"iSpindel: Failed to parse JSON. Body: {body[:500]}, Error: {e}")
        return {"status": "error", "message": "Invalid JSON"}

    logger.info(f"iSpindel: Received payload: {raw}")
    payload = ISpindelPayload(**raw)

    # Identify device
    device_identifier = str(payload.ID) if payload.ID else payload.name
    if not device_identifier:
        return {"status": "error", "message": "No device identifier provided"}

    # Find or create device
    device = db.query(ISpindelDevice).filter(
        ISpindelDevice.device_identifier == device_identifier
    ).first()

    if not device:
        device = ISpindelDevice(
            device_name=payload.name or f"iSpindel-{device_identifier}",
            device_identifier=device_identifier,
        )
        db.add(device)
        db.flush()

    # Update device info
    device.last_seen = datetime.now(timezone.utc)
    device.latest_gravity = payload.gravity
    device.latest_temperature = payload.temperature
    device.latest_battery_voltage = payload.battery
    device.updated_at = datetime.now(timezone.utc)

    # Create reading
    reading = Reading(
        brew_id=device.linked_brew_id,
        device_id=device.id,
        source="ispindel",
        timestamp=datetime.now(timezone.utc),
        gravity=payload.gravity,
        temperature=payload.temperature,
        temperature_unit=payload.temp_units or "C",
        battery_voltage=payload.battery,
        angle=payload.angle,
        raw_payload=raw,
    )
    db.add(reading)
    db.commit()

    # Check for stable gravity (same reading for 3+ days) -> ready to rack/bottle
    if device.linked_brew_id and payload.gravity:
        await check_stable_gravity(device.linked_brew_id, db)

    return {"status": "ok", "message": "Reading received"}


@router.get("/devices", response_model=List[ISpindelDeviceResponse])
def list_devices(db: Session = Depends(get_db)):
    devices = db.query(ISpindelDevice).order_by(ISpindelDevice.updated_at.desc()).all()
    return devices


@router.post("/devices", response_model=ISpindelDeviceResponse, status_code=201)
def create_device(device_in: ISpindelDeviceUpdate, db: Session = Depends(get_db)):
    device = ISpindelDevice(device_name=device_in.device_name or "New Device")
    db.add(device)
    db.commit()
    db.refresh(device)
    return device


@router.put("/devices/{device_id}", response_model=ISpindelDeviceResponse)
def update_device(device_id: int, device_in: ISpindelDeviceUpdate, db: Session = Depends(get_db)):
    device = db.query(ISpindelDevice).filter(ISpindelDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    if device_in.device_name is not None:
        device.device_name = device_in.device_name
    device.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)
    return device


@router.post("/devices/{device_id}/link/{brew_id}", response_model=ISpindelDeviceResponse)
def link_device(device_id: int, brew_id: int, db: Session = Depends(get_db)):
    device = db.query(ISpindelDevice).filter(ISpindelDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    device.linked_brew_id = brew_id
    device.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)
    return device


@router.post("/devices/{device_id}/unlink", response_model=ISpindelDeviceResponse)
def unlink_device(device_id: int, db: Session = Depends(get_db)):
    device = db.query(ISpindelDevice).filter(ISpindelDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    device.linked_brew_id = None
    device.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)
    return device
