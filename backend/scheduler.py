import asyncio
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from database import SessionLocal
from models import Brew
from notifications import send_notification
from routes_brews import get_reminder_status

scheduler = AsyncIOScheduler()


async def check_reminders():
    """Check all brews for due/overdue reminders and send notifications."""
    db: Session = SessionLocal()
    try:
        brews = db.query(Brew).filter(Brew.status.in_(["Fermenting", "Conditioning"])).all()
        for brew in brews:
            status = get_reminder_status(brew)
            if status in ("Due today", "Overdue"):
                await send_notification(brew, status, db)
    finally:
        db.close()


def start_scheduler():
    """Start the background scheduler for reminder checks."""
    scheduler.add_job(check_reminders, "interval", hours=6, id="check_reminders", replace_existing=True)
    scheduler.start()
