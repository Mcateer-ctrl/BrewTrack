from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class Brew(Base):
    __tablename__ = "brews"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # Beer, Cider, Wine, Other
    status = Column(String, nullable=False, default="Planned")
    start_date = Column(DateTime, nullable=True)
    expected_fermentation_days_min = Column(Integer, nullable=True)
    expected_fermentation_days_max = Column(Integer, nullable=True)
    expected_check_date = Column(DateTime, nullable=True)
    last_checked_at = Column(DateTime, nullable=True)
    starting_gravity = Column(Float, nullable=True)
    final_gravity = Column(Float, nullable=True)
    target_abv = Column(Float, nullable=True)
    calculated_abv = Column(Float, nullable=True)
    yeast_used = Column(String, nullable=True)
    yeast_nutrients_used = Column(String, nullable=True)
    base_liquid_used = Column(String, nullable=True)
    amount_of_liquid = Column(Float, nullable=True)
    amount_unit = Column(String, nullable=True, default="Litres")
    fermentation_temperature = Column(Float, nullable=True)
    batch_number = Column(String, nullable=True)
    bottling_date = Column(DateTime, nullable=True)
    rating = Column(Integer, nullable=True)
    tasting_notes = Column(Text, nullable=True)
    general_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    readings = relationship("Reading", back_populates="brew", cascade="all, delete-orphan")
    expenses = relationship("ExpenseItem", back_populates="brew", cascade="all, delete-orphan")
    notification_logs = relationship("NotificationLog", back_populates="brew", cascade="all, delete-orphan")


class Reading(Base):
    __tablename__ = "readings"

    id = Column(Integer, primary_key=True, index=True)
    brew_id = Column(Integer, ForeignKey("brews.id"), nullable=True)
    device_id = Column(Integer, ForeignKey("ispindel_devices.id"), nullable=True)
    source = Column(String, nullable=False, default="manual")  # manual, ispindel
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    gravity = Column(Float, nullable=True)
    temperature = Column(Float, nullable=True)
    temperature_unit = Column(String, nullable=True, default="C")
    battery_voltage = Column(Float, nullable=True)
    angle = Column(Float, nullable=True)
    raw_payload = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    brew = relationship("Brew", back_populates="readings")
    device = relationship("ISpindelDevice", back_populates="readings")


class ISpindelDevice(Base):
    __tablename__ = "ispindel_devices"

    id = Column(Integer, primary_key=True, index=True)
    device_name = Column(String, nullable=False)
    device_identifier = Column(String, nullable=True, unique=True)
    linked_brew_id = Column(Integer, ForeignKey("brews.id"), nullable=True)
    last_seen = Column(DateTime, nullable=True)
    latest_gravity = Column(Float, nullable=True)
    latest_temperature = Column(Float, nullable=True)
    latest_battery_voltage = Column(Float, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    readings = relationship("Reading", back_populates="device")


class NotificationLog(Base):
    __tablename__ = "notification_logs"

    id = Column(Integer, primary_key=True, index=True)
    brew_id = Column(Integer, ForeignKey("brews.id"), nullable=True)
    notification_type = Column(String, nullable=False)
    channel = Column(String, nullable=False)  # discord, telegram
    sent_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    message = Column(Text, nullable=True)
    status = Column(String, nullable=True)

    brew = relationship("Brew", back_populates="notification_logs")


class ExpenseItem(Base):
    __tablename__ = "expense_items"

    id = Column(Integer, primary_key=True, index=True)
    brew_id = Column(Integer, ForeignKey("brews.id"), nullable=False)
    name = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    brew = relationship("Brew", back_populates="expenses")
