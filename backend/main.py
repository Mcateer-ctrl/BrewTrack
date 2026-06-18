from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from routes_brews import router as brews_router
from routes_readings import router as readings_router
from routes_ispindel import router as ispindel_router
from routes_notifications import router as notifications_router
from routes_export import router as export_router
from routes_expenses import router as expenses_router
from scheduler import start_scheduler
from config import settings

import os
os.makedirs("/app/data", exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)

    # One-time migration: convert any Gallons entries to Litres
    from sqlalchemy.orm import Session
    from models import Brew as BrewModel
    session = Session(bind=engine)
    gallon_brews = session.query(BrewModel).filter(BrewModel.amount_unit == "Gallons").all()
    for brew in gallon_brews:
        brew.amount_of_liquid = round(brew.amount_of_liquid * 3.78541, 2)
        brew.amount_unit = "Litres"
    if gallon_brews:
        session.commit()
    session.close()

    start_scheduler()
    yield
    # Shutdown


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=True,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(brews_router)
app.include_router(readings_router)
app.include_router(ispindel_router)
app.include_router(notifications_router)
app.include_router(export_router)
app.include_router(expenses_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": settings.app_name}
