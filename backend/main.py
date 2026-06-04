from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from routes_brews import router as brews_router
from routes_readings import router as readings_router
from routes_ispindel import router as ispindel_router
from routes_notifications import router as notifications_router
from routes_export import router as export_router
from scheduler import start_scheduler
from config import settings

import os
os.makedirs("/app/data", exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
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


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": settings.app_name}
