# BrewTrack

A self-hosted Homebrew tracking application for managing beer, cider, and wine brews. Track fermentation, ingest iSpindel hydrometer data, get reminders, and export your data.

## Features

- **Dashboard** — Card-based overview of all brews with status, gravity, temperature, and reminder info
- **Brew Tracking** — Full lifecycle: Planned → Fermenting → Conditioning → Bottled → Completed
- **Gravity & ABV** — Manual readings + automatic ABV calculation
- **iSpindel Integration** — Real-time gravity/temperature from iSpindel hydrometers
- **Fermentation Reminders** — Automatic check dates with Discord/Telegram notifications
- **Dark Mode** — Full light/dark mode support
- **Mobile-first** — Responsive design for phone and desktop
- **JSON Export** — Download all data as structured JSON
- **Docker Compose** — Single command deployment

## Screenshots

_Coming soon_

---

## Quick Start

### 1. Clone and configure

```bash
cd BrewTrack
cp .env.example .env
# Edit .env with your settings (Discord/Telegram webhooks optional)
```

### 2. Start with Docker Compose

```bash
docker compose up -d
```

### 3. Access the app

- **Frontend:** http://YOUR_NAS_IP:5656
- **Backend API:** http://YOUR_NAS_IP:5555
- **API Docs:** http://YOUR_NAS_IP:5555/docs

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_NAME` | BrewTrack | Application name |
| `DATABASE_URL` | `sqlite:////app/data/homebrew.db` | SQLite database path |
| `NOTIFICATIONS_ENABLED` | `true` | Enable/disable notifications |
| `DISCORD_WEBHOOK_URL` | _(empty)_ | Discord webhook URL for reminders |
| `TELEGRAM_BOT_TOKEN` | _(empty)_ | Telegram bot token |
| `TELEGRAM_CHAT_ID` | _(empty)_ | Telegram chat ID |
| `DEFAULT_TEMPERATURE_UNIT` | `C` | Default temperature unit (C/F) |

---

## iSpindel Setup

### Configure your iSpindel

1. Connect to your iSpindel's WiFi configuration portal
2. Set the **Service Type** to **HTTP**
3. Set the **Server URL** to:

```
http://YOUR_NAS_IP:5555/api/ispindel
```

4. Save and let the iSpindel restart

### Linking to a brew

1. Once the first reading is received, the device appears on the **Devices** page (`/devices`)
2. Select a brew from the dropdown to link the device
3. Readings will now appear on the brew's detail page with gravity and temperature charts
4. The brew card on the dashboard will show live gravity/temperature from the iSpindel

### iSpindel payload format

The endpoint accepts the standard iSpindel JSON format:

```json
{
  "name": "iSpindel001",
  "ID": 12345,
  "token": "token123",
  "angle": 25.5,
  "temperature": 20.1,
  "temp_units": "C",
  "battery": 4.12,
  "gravity": 1.042,
  "interval": 300,
  "RSSI": -65
}
```

---

## How Reminders Work

1. When creating a brew, set **Min/Max Fermentation Days** (e.g., 7-10)
2. The app calculates an **Expected Check Date** = Start Date + Min Days
3. The dashboard shows reminder status:
   - **Not due** — Still fermenting within expected window
   - **Due today** — Check date is today
   - **Overdue** — Past the check date
   - **Checked** — User marked as checked
4. If notifications are configured, the background scheduler sends Discord/Telegram reminders every 6 hours for due/overdue brews (max once per day per brew)

### Testing reminders

Go to **Settings** → Click **Test Notification** to verify your webhook configuration.

---

## API Examples

### Create a brew

```bash
curl -X POST http://localhost:5555/api/brews \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Apple Cider Batch 001",
    "type": "Cider",
    "status": "Fermenting",
    "start_date": "2026-05-21T00:00:00Z",
    "expected_fermentation_days_min": 7,
    "expected_fermentation_days_max": 14,
    "starting_gravity": 1.050,
    "yeast_used": "Mangrove Jack M02",
    "base_liquid_used": "Pressed Apple Juice",
    "amount_of_liquid": 23,
    "amount_unit": "Litres"
  }'
```

### Add a manual gravity reading

```bash
curl -X POST http://localhost:5555/api/brews/1/readings \
  -H "Content-Type: application/json" \
  -d '{
    "gravity": 1.020,
    "temperature": 19.5,
    "source": "manual"
  }'
```

### Send iSpindel data

```bash
curl -X POST http://localhost:5555/api/ispindel \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iSpindel001",
    "ID": 1,
    "angle": 25.5,
    "temperature": 20.1,
    "temp_units": "C",
    "battery": 4.12,
    "gravity": 1.035,
    "interval": 300
  }'
```

### Export all data

```bash
curl http://localhost:5555/api/export/json -o brewtrack-backup.json
```

---

## Backup

The SQLite database is stored in `./data/homebrew.db`. To back up:

```bash
# Stop containers (optional, for clean backup)
docker compose stop

# Copy the database
cp ./data/homebrew.db ./data/homebrew-backup-$(date +%Y%m%d).db

# Or use the JSON export
curl http://localhost:5555/api/export/json > brewtrack-backup.json

# Restart
docker compose up -d
```

---

## Project Structure

```
BrewTrack/
├── docker-compose.yml
├── .env.example
├── .env
├── data/                    # SQLite database (persisted)
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py              # FastAPI app entry point
│   ├── config.py            # Settings/env config
│   ├── database.py          # SQLAlchemy setup
│   ├── models.py            # Database models
│   ├── schemas.py           # Pydantic schemas
│   ├── routes_brews.py      # Brew CRUD endpoints
│   ├── routes_readings.py   # Reading endpoints
│   ├── routes_ispindel.py   # iSpindel ingestion
│   ├── routes_notifications.py
│   ├── routes_export.py
│   ├── notifications.py     # Discord/Telegram sending
│   └── scheduler.py         # Background reminder checker
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api.ts
        ├── components/
        │   ├── Layout.tsx
        │   ├── BrewCard.tsx
        │   └── BrewForm.tsx
        └── pages/
            ├── Dashboard.tsx
            ├── AddBrew.tsx
            ├── EditBrew.tsx
            ├── BrewDetail.tsx
            ├── Devices.tsx
            └── Settings.tsx
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Frontend can't reach API | Ensure backend container is running: `docker compose logs backend` |
| Database not persisting | Check `./data/` directory exists and has write permissions |
| iSpindel not showing up | Verify iSpindel URL is `http://NAS_IP:5555/api/ispindel` (not port 5656) |
| Notifications not sending | Check `.env` webhook URLs, then use Settings → Test Notification |
| Dark mode not working | Clear browser localStorage and reload |

---

## Tech Stack

- **Backend:** Python, FastAPI, SQLAlchemy, SQLite, APScheduler
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons
- **Deployment:** Docker Compose, Nginx

---

## License

Personal use. Built for self-hosting on a NAS.
