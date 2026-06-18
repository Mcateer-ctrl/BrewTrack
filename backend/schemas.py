from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Any
from datetime import datetime


# --- Brew Schemas ---

class BrewBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    type: str = Field(..., pattern="^(Beer|Cider|Wine|Other)$")
    status: str = Field(default="Planned")
    start_date: Optional[datetime] = None
    expected_fermentation_days_min: Optional[int] = Field(None, gt=0)
    expected_fermentation_days_max: Optional[int] = Field(None, gt=0)
    expected_check_date: Optional[datetime] = None
    starting_gravity: Optional[float] = Field(None, ge=0.990, le=1.200)
    final_gravity: Optional[float] = Field(None, ge=0.990, le=1.200)
    target_abv: Optional[float] = None
    yeast_used: Optional[str] = None
    yeast_nutrients_used: Optional[str] = None
    base_liquid_used: Optional[str] = None
    amount_of_liquid: Optional[float] = Field(None, gt=0)
    amount_unit: Optional[str] = Field(None, pattern="^(Litres)$")
    fermentation_temperature: Optional[float] = None
    batch_number: Optional[str] = None
    bottling_date: Optional[datetime] = None
    rating: Optional[int] = Field(None, ge=1, le=5)
    tasting_notes: Optional[str] = None
    general_notes: Optional[str] = None


class BrewCreate(BrewBase):
    pass


class BrewUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    type: Optional[str] = Field(None, pattern="^(Beer|Cider|Wine|Other)$")
    status: Optional[str] = None
    start_date: Optional[datetime] = None
    expected_fermentation_days_min: Optional[int] = Field(None, gt=0)
    expected_fermentation_days_max: Optional[int] = Field(None, gt=0)
    expected_check_date: Optional[datetime] = None
    starting_gravity: Optional[float] = Field(None, ge=0.990, le=1.200)
    final_gravity: Optional[float] = Field(None, ge=0.990, le=1.200)
    target_abv: Optional[float] = None
    yeast_used: Optional[str] = None
    yeast_nutrients_used: Optional[str] = None
    base_liquid_used: Optional[str] = None
    amount_of_liquid: Optional[float] = Field(None, gt=0)
    amount_unit: Optional[str] = Field(None, pattern="^(Litres)$")
    fermentation_temperature: Optional[float] = None
    batch_number: Optional[str] = None
    bottling_date: Optional[datetime] = None
    rating: Optional[int] = Field(None, ge=1, le=5)
    tasting_notes: Optional[str] = None
    general_notes: Optional[str] = None


class BrewResponse(BrewBase):
    id: int
    calculated_abv: Optional[float] = None
    current_abv: Optional[float] = None
    last_checked_at: Optional[datetime] = None
    latest_gravity: Optional[float] = None
    latest_temperature: Optional[float] = None
    ispindel_linked: bool = False
    reminder_status: Optional[str] = None
    days_fermenting: Optional[int] = None
    total_expenses: Optional[float] = None
    per_liter_price: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# --- Reading Schemas ---

class ReadingBase(BaseModel):
    gravity: Optional[float] = Field(None, ge=0.5, le=2.0)
    temperature: Optional[float] = None
    temperature_unit: Optional[str] = Field(default="C")
    timestamp: Optional[datetime] = None


class ReadingCreate(ReadingBase):
    source: str = Field(default="manual", pattern="^(manual|ispindel)$")


class ReadingResponse(ReadingBase):
    id: int
    brew_id: Optional[int] = None
    device_id: Optional[int] = None
    source: str
    battery_voltage: Optional[float] = None
    angle: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


# --- Expense Schemas ---

class ExpenseItemCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    price: float = Field(..., gt=0)


class ExpenseItemResponse(BaseModel):
    id: int
    brew_id: int
    name: str
    price: float
    created_at: datetime

    class Config:
        from_attributes = True


# --- iSpindel Schemas ---

class ISpindelPayload(BaseModel):
    name: Optional[str] = None
    ID: Optional[Any] = None
    token: Optional[str] = None
    angle: Optional[float] = None
    temperature: Optional[float] = None
    temp_units: Optional[str] = None
    battery: Optional[float] = None
    gravity: Optional[float] = None
    interval: Optional[Any] = None
    RSSI: Optional[Any] = None

    class Config:
        extra = "allow"


class ISpindelDeviceResponse(BaseModel):
    id: int
    device_name: str
    device_identifier: Optional[str] = None
    linked_brew_id: Optional[int] = None
    last_seen: Optional[datetime] = None
    latest_gravity: Optional[float] = None
    latest_temperature: Optional[float] = None
    latest_battery_voltage: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ISpindelDeviceUpdate(BaseModel):
    device_name: Optional[str] = None


# --- Notification Schemas ---

class NotificationLogResponse(BaseModel):
    id: int
    brew_id: Optional[int] = None
    notification_type: str
    channel: str
    sent_at: datetime
    message: Optional[str] = None
    status: Optional[str] = None

    class Config:
        from_attributes = True


# --- Settings Schemas ---

class NotificationSettings(BaseModel):
    notifications_enabled: bool
    discord_webhook_url: Optional[str] = None
    telegram_bot_token: Optional[str] = None
    telegram_chat_id: Optional[str] = None


# --- Export Schema ---

class ExportResponse(BaseModel):
    exported_at: str
    brews: List[dict]
    readings: List[dict]
    devices: List[dict]
