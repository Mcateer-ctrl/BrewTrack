from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone

from database import get_db
from models import Brew, NotificationLog
from schemas import NotificationLogResponse, NotificationSettings
from config import settings
from notifications import send_discord_notification, send_telegram_notification
from routes_brews import get_reminder_status

router = APIRouter(prefix="/api", tags=["notifications"])


@router.get("/reminders")
def get_reminders(db: Session = Depends(get_db)):
    brews = db.query(Brew).filter(Brew.status.in_(["Fermenting", "Conditioning"])).all()
    reminders = []
    for brew in brews:
        status = get_reminder_status(brew)
        if status and status != "Checked":
            reminders.append({
                "brew_id": brew.id,
                "brew_name": brew.name,
                "status": status,
                "expected_check_date": brew.expected_check_date.isoformat() if brew.expected_check_date else None,
            })
    return reminders


@router.post("/notifications/test")
async def test_notification():
    message = "🍺 BrewTrack Test Notification\n\nThis is a test notification from BrewTrack."
    results = {}

    if settings.discord_webhook_url:
        results["discord"] = await send_discord_notification(message)
    else:
        results["discord"] = "not configured"

    if settings.telegram_bot_token and settings.telegram_chat_id:
        results["telegram"] = await send_telegram_notification(message)
    else:
        results["telegram"] = "not configured"

    return {"status": "ok", "results": results}


@router.get("/settings/notifications", response_model=NotificationSettings)
def get_notification_settings():
    return NotificationSettings(
        notifications_enabled=settings.notifications_enabled,
        discord_webhook_url=settings.discord_webhook_url,
        telegram_bot_token=settings.telegram_bot_token,
        telegram_chat_id=settings.telegram_chat_id,
    )
