import httpx
from config import settings
from models import Brew, NotificationLog
from sqlalchemy.orm import Session
from datetime import datetime, timezone


def format_reminder_message(brew: Brew, status: str) -> str:
    msg = f"🍺 Homebrew Reminder\n\n"
    msg += f'"{brew.name}" is {"due to be checked today" if status == "Due today" else "overdue for checking"}.\n\n'
    msg += f"Started: {brew.start_date.strftime('%Y-%m-%d') if brew.start_date else 'N/A'}\n"
    if brew.expected_fermentation_days_min and brew.expected_fermentation_days_max:
        msg += f"Expected fermentation window: {brew.expected_fermentation_days_min}-{brew.expected_fermentation_days_max} days\n"
    msg += f"Current status: {brew.status}\n"
    return msg


async def send_discord_notification(message: str) -> bool:
    if not settings.discord_webhook_url:
        return False
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                settings.discord_webhook_url,
                json={"content": message},
                timeout=10,
            )
            return resp.status_code in (200, 204)
    except Exception:
        return False


async def send_telegram_notification(message: str) -> bool:
    if not settings.telegram_bot_token or not settings.telegram_chat_id:
        return False
    try:
        url = f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage"
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                url,
                json={"chat_id": settings.telegram_chat_id, "text": message},
                timeout=10,
            )
            return resp.status_code == 200
    except Exception:
        return False


async def send_notification(brew: Brew, status: str, db: Session) -> None:
    if not settings.notifications_enabled:
        return

    message = format_reminder_message(brew, status)

    # Check if notification was already sent today for this brew
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    existing = (
        db.query(NotificationLog)
        .filter(
            NotificationLog.brew_id == brew.id,
            NotificationLog.sent_at >= today_start,
        )
        .first()
    )
    if existing:
        return

    # Send to Discord
    if settings.discord_webhook_url:
        success = await send_discord_notification(message)
        log = NotificationLog(
            brew_id=brew.id,
            notification_type="reminder",
            channel="discord",
            message=message,
            status="sent" if success else "failed",
        )
        db.add(log)

    # Send to Telegram
    if settings.telegram_bot_token and settings.telegram_chat_id:
        success = await send_telegram_notification(message)
        log = NotificationLog(
            brew_id=brew.id,
            notification_type="reminder",
            channel="telegram",
            message=message,
            status="sent" if success else "failed",
        )
        db.add(log)

    db.commit()
