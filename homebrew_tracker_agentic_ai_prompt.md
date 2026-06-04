# Build a Self-Hosted Homebrew Tracking App called BrewTrack

You are an expert full-stack software engineer. Build a simple, modern, self-hosted Homebrew tracking application for managing beer, cider, and wine brews.

The app should run locally on a NAS using Docker Compose. It should be accessible on the local network and should not require login or authentication.

## Goal

Create a lightweight Homebrew tracking app where I can:

- Track multiple active and completed brews
- Store recipe and fermentation details
- Manually enter starting and final gravity readings
- Ingest iSpindel hydrometer data for gravity and temperature trends
- See current gravity and temperature on brew cards when iSpindel is connected
- Receive reminders when a brew is due to be checked
- Send reminders to Discord or Telegram via webhook
- Export all data as JSON
- Run everything locally using Docker Compose

---

# Tech Stack

Use the following stack:

## Backend

- Python
- FastAPI
- SQLite
- SQLAlchemy ORM
- Alembic migrations if useful
- Pydantic schemas
- REST API
- Background scheduler for reminders/checks

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Modern responsive design
- Mobile-first layout
- Light and dark mode support
- Card-based dashboard

## Deployment

- Docker Compose
- Backend container
- Frontend container
- SQLite database stored in a Docker volume or bind-mounted data directory
- Environment variables for configuration
- Designed to run on an existing Docker host on a NAS

---

# Core Features

## 1. Dashboard

Create a dashboard showing all current brews in a card view.

Each brew card should show:

- Brew name
- Brew type: Beer, Cider, Wine, Other
- Current status
- Start date
- Expected check date
- Days fermenting
- Starting gravity
- Latest gravity
- Latest temperature
- Calculated ABV if final gravity is available
- iSpindel connection status if linked
- Reminder status, e.g. `Due to check`, `Not due`, `Overdue`

The dashboard should include:

- Search by brew name
- Filter by brew type
- Filter by status
- Section for active brews
- Section for brews due to check
- Section for recently completed brews
- Clean card-based UI
- Colour-coded status badges
- Mobile-first responsive layout

Clicking a brew card should open a deeper brew detail view.

---

## 2. Brew Statuses

Support the following brew statuses:

- Planned
- Fermenting
- Conditioning
- Bottled
- Completed
- Failed / Discarded

Statuses should be editable from the brew detail page.

---

## 3. Add/Edit Brew

Create forms to add and edit a brew.

Each brew should support the following fields:

```text
id
name
type
status
start_date
expected_fermentation_days_min
expected_fermentation_days_max
expected_check_date
starting_gravity
final_gravity
target_abv
calculated_abv
yeast_used
yeast_nutrients_used
base_liquid_used
amount_of_liquid
amount_unit
fermentation_temperature
batch_number
bottling_date
rating
tasting_notes
general_notes
created_at
updated_at
```

### Brew type options

```text
Beer
Cider
Wine
Other
```

### Amount units

Support at least:

```text
Litres
Gallons
```

---

## 4. Gravity and ABV

The app should allow:

- Manual entry of starting gravity
- Manual entry of final gravity
- Multiple gravity readings over time
- Automatic ABV calculation when starting and final gravity are available

Use the standard approximate ABV formula:

```text
ABV = (Starting Gravity - Final Gravity) * 131.25
```

Example:

```text
Starting Gravity: 1.050
Final Gravity: 1.000
ABV = 6.56%
```

The app should show calculated ABV clearly on the brew detail page and card view where available.

---

## 5. Gravity Readings

Support manual gravity readings and iSpindel readings.

Each reading should contain:

```text
id
brew_id
source
timestamp
gravity
temperature
temperature_unit
battery_voltage
angle
raw_payload
created_at
```

`source` should support:

```text
manual
ispindel
```

The brew detail page should show:

- Gravity trend chart
- Temperature trend chart
- Reading history table
- Latest gravity
- Latest temperature
- Time since latest reading

Use simple clean charts.

---

# iSpindel Integration

## 6. Basic iSpindel Ingestion

Add basic support for receiving iSpindel data.

Create a backend endpoint such as:

```http
POST /api/ispindel
```

or:

```http
POST /api/ispindel/{device_id}
```

The endpoint should accept JSON payloads from an iSpindel-compatible device.

The system should store the raw payload as JSON for debugging and future compatibility.

Support commonly used fields where available, such as:

```text
name
ID
token
angle
temperature
temp_units
battery
gravity
interval
RSSI
```

The endpoint should:

- Identify the iSpindel device by name or ID
- Store the reading
- Link the reading to a brew if the device is assigned to a brew
- If no brew is linked, store the reading as unassigned
- Return a simple success response

Example response:

```json
{
  "status": "ok",
  "message": "Reading received"
}
```

---

## 7. iSpindel Device Management

Create a simple page or section for iSpindel devices.

Each iSpindel device should support:

```text
id
device_name
device_identifier
linked_brew_id
last_seen
latest_gravity
latest_temperature
latest_battery_voltage
created_at
updated_at
```

Features:

- View known iSpindel devices
- Manually add/edit device name
- Link a device to a current brew
- Unlink a device from a brew
- Show last seen timestamp
- Show latest gravity and temperature
- Show whether device is currently linked to a brew

If a device is linked to a brew, the latest gravity and temperature should appear on the brew card.

---

# Brew Detail View

## 8. Brew Detail Page

When clicking a brew card, open a detailed brew page.

This page should show:

- Main brew information
- Status
- Dates
- Starting gravity
- Final gravity
- Calculated ABV
- Current/latest gravity
- Current/latest temperature
- Yeast used
- Yeast nutrients used
- Base liquid used
- Amount of liquid
- Batch number
- Bottling date
- Rating
- Tasting notes
- General notes
- Linked iSpindel device, if any
- Gravity chart
- Temperature chart
- Reading history
- Reminder/check status

Actions on this page:

- Edit brew
- Add manual gravity reading
- Add final gravity
- Change status
- Link/unlink iSpindel
- Mark as checked
- Mark as completed
- Delete brew, with confirmation

---

# Reminders and Notifications

## 9. Fermentation Check Reminders

When creating a brew, allow the user to define when fermentation should be checked.

For example:

```text
Expected fermentation window: 7-10 days
```

The app should calculate an expected check date based on the start date and the minimum expected fermentation days.

Example:

```text
Start date: 2026-05-21
Expected fermentation: 7-10 days
Check date: 2026-05-28
```

The app should show reminders:

- In the dashboard
- On the brew card
- On the brew detail page

Reminder states:

```text
Not due
Due today
Overdue
Checked
```

The user should be able to mark a reminder as checked.

---

## 10. Discord and Telegram Webhook Notifications

Support optional notifications through:

- Discord webhook
- Telegram bot/webhook configuration

Configuration should be done using environment variables and/or a simple settings page.

Environment variables:

```env
DISCORD_WEBHOOK_URL=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
NOTIFICATIONS_ENABLED=true
```

Notification behaviour:

- Send a notification when a brew becomes due to check
- Send a notification when a brew is overdue
- Do not spam repeated notifications
- Track when each reminder notification was last sent
- Allow notifications to be disabled

Example Discord/Telegram message:

```text
🍺 Homebrew Reminder

"Cider Batch 001" is due to be checked today.

Started: 2026-05-21
Expected fermentation window: 7-10 days
Current status: Fermenting
Latest gravity: 1.012
Latest temperature: 19.4°C
```

---

# Export

## 11. JSON Export

Add a JSON export feature.

The user should be able to export:

- All brews
- All readings
- All iSpindel devices
- All reminders/settings where appropriate

Create an endpoint:

```http
GET /api/export/json
```

The frontend should include an “Export JSON” button.

The exported JSON should be structured and human-readable.

Example structure:

```json
{
  "exported_at": "2026-05-21T14:00:00Z",
  "brews": [],
  "readings": [],
  "devices": []
}
```

---

# API Requirements

Create REST endpoints for at least:

## Brews

```http
GET /api/brews
POST /api/brews
GET /api/brews/{brew_id}
PUT /api/brews/{brew_id}
DELETE /api/brews/{brew_id}
```

## Readings

```http
GET /api/brews/{brew_id}/readings
POST /api/brews/{brew_id}/readings
DELETE /api/readings/{reading_id}
```

## iSpindel

```http
POST /api/ispindel
GET /api/ispindel/devices
POST /api/ispindel/devices
PUT /api/ispindel/devices/{device_id}
POST /api/ispindel/devices/{device_id}/link/{brew_id}
POST /api/ispindel/devices/{device_id}/unlink
```

## Notifications

```http
GET /api/reminders
POST /api/brews/{brew_id}/mark-checked
POST /api/notifications/test
```

## Export

```http
GET /api/export/json
```

---

# Database Models

Create SQLite-backed models for:

## Brew

Fields:

```text
id
name
type
status
start_date
expected_fermentation_days_min
expected_fermentation_days_max
expected_check_date
last_checked_at
starting_gravity
final_gravity
target_abv
calculated_abv
yeast_used
yeast_nutrients_used
base_liquid_used
amount_of_liquid
amount_unit
fermentation_temperature
batch_number
bottling_date
rating
tasting_notes
general_notes
created_at
updated_at
```

## Reading

Fields:

```text
id
brew_id
device_id
source
timestamp
gravity
temperature
temperature_unit
battery_voltage
angle
raw_payload
created_at
```

## ISpindelDevice

Fields:

```text
id
device_name
device_identifier
linked_brew_id
last_seen
latest_gravity
latest_temperature
latest_battery_voltage
created_at
updated_at
```

## NotificationLog

Fields:

```text
id
brew_id
notification_type
channel
sent_at
message
status
```

---

# Frontend Pages

Build the following frontend pages:

## 1. Dashboard

Route:

```text
/
```

Features:

- Brew cards
- Search
- Filters
- Due reminders
- Current gravity/temp on cards
- Add brew button
- Light/dark mode toggle

## 2. Add Brew

Route:

```text
/brews/new
```

Features:

- Form for all brew fields
- Validation
- Save and return to dashboard

## 3. Brew Detail

Route:

```text
/brews/:id
```

Features:

- Full brew information
- Edit actions
- Gravity chart
- Temperature chart
- Readings table
- Add manual reading
- Mark checked
- Link iSpindel device

## 4. Edit Brew

Route:

```text
/brews/:id/edit
```

## 5. iSpindel Devices

Route:

```text
/devices
```

Features:

- List devices
- Show linked brew
- Link/unlink to brew
- Last seen
- Latest gravity/temp/battery

## 6. Settings

Route:

```text
/settings
```

Features:

- Notification settings
- Discord webhook config
- Telegram config
- Test notification button
- Export JSON button

---

# Design Requirements

The UI should be:

- Modern
- Simple
- Clean
- Mobile-first
- Responsive
- Easy to use on a phone
- Usable on desktop
- Light and dark mode compatible

Use:

- Card layout
- Rounded corners
- Soft shadows
- Clear spacing
- Colour-coded badges
- Simple icons where useful
- Charts for gravity and temperature trends

Avoid clutter. This is a personal-use local app, not an enterprise dashboard.

---

# Docker Requirements

Create a production-ready Docker Compose setup.

Include:

```text
docker-compose.yml
backend/Dockerfile
frontend/Dockerfile
.env.example
README.md
```

The app should be started with:

```bash
docker compose up -d
```

Example ports:

```text
Frontend: 5656
Backend API: 5555
```

SQLite data should persist across container restarts.

Example volume:

```yaml
volumes:
  - ./data:/app/data
```

---

# Environment Variables

Create a `.env.example` file with:

```env
APP_NAME=Homebrew Tracker
APP_ENV=production
DATABASE_URL=sqlite:////app/data/homebrew.db

BACKEND_PORT=5555
FRONTEND_PORT=5656

NOTIFICATIONS_ENABLED=true
DISCORD_WEBHOOK_URL=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

DEFAULT_TEMPERATURE_UNIT=C
```

---

# README Requirements

Create a clear README with:

- App overview
- Features
- Screenshots section placeholder
- Docker Compose setup instructions
- Environment variable documentation
- iSpindel setup instructions
- How to configure the iSpindel endpoint
- How to link iSpindel to a brew
- How reminders work
- How to export JSON
- Backup instructions for the SQLite database
- Basic troubleshooting

---

# iSpindel Setup Documentation

In the README, include an example iSpindel endpoint URL.

For example:

```text
http://YOUR_NAS_IP:5555/api/ispindel
```

Explain that the iSpindel should be configured to send HTTP/JSON data to this endpoint.

Explain that once the first reading is received, the device should appear in the devices page and can then be linked to a brew.

---

# Validation and UX

Implement validation for:

- Brew name is required
- Brew type is required
- Start date is required for active brews
- Gravity values should be realistic, e.g. 0.990 to 1.200
- Amount of liquid must be positive
- Expected fermentation days must be positive
- Final gravity should generally be lower than starting gravity, but allow override
- Webhook URLs should be validated where possible

Show friendly error messages.

---

# Acceptance Criteria

The project is complete when:

1. I can run the app using Docker Compose on my NAS.
2. I can open the frontend from another device on my local network on port 5656.
3. I can access the backend API on port 5555.
4. I can add a new cider, beer, or wine brew.
5. I can see all brews as cards on the dashboard.
6. I can click a card to see a detailed brew page.
7. I can manually enter starting and final gravity.
8. The app calculates ABV automatically.
9. I can add multiple manual gravity readings.
10. The app exposes an iSpindel ingestion endpoint.
11. iSpindel readings are stored in SQLite.
12. I can link an iSpindel device to a brew.
13. Linked iSpindel readings appear in gravity and temperature charts.
14. Latest iSpindel gravity and temperature appear on the brew card.
15. The app shows when a brew is due to be checked.
16. The app can send Discord or Telegram reminder notifications.
17. I can export all app data as JSON.
18. Data persists after restarting containers.
19. The UI works well on mobile and desktop.
20. The app supports both light and dark mode.
21. A clear README explains setup and usage.

---

# Development Instructions

Build this as a complete working project, not just pseudocode.

Use sensible defaults and keep the architecture simple.

Prioritise:

1. Working Docker Compose setup
2. Clean data model
3. Reliable iSpindel ingestion
4. Simple, modern UI
5. Good README documentation

If any implementation detail is ambiguous, make a reasonable decision and document it in the README.

After implementation, provide:

- File tree
- Setup instructions
- Any assumptions made
- Example API requests
- Example iSpindel payload
- How to test reminders
- How to back up the SQLite database
