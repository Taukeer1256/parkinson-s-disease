"""Database models — SQLAlchemy ORM"""

from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Patient(Base):
    __tablename__ = "patients"

    id            = Column(Integer, primary_key=True, index=True)
    name          = Column(String(100), nullable=False)
    age           = Column(Integer)
    gender        = Column(String(10))
    email         = Column(String(150), unique=True, index=True)
    phone         = Column(String(20))
    notes         = Column(Text)
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), onupdate=func.now())

    predictions   = relationship("Prediction", back_populates="patient", cascade="all, delete")


class Prediction(Base):
    __tablename__ = "predictions"

    id                  = Column(Integer, primary_key=True, index=True)
    patient_id          = Column(Integer, ForeignKey("patients.id"), nullable=True)
    modality            = Column(String(20))       # voice | handwriting | ensemble
    prediction          = Column(String(50))       # Healthy | Parkinson's Detected
    probability         = Column(Float)
    confidence          = Column(Float)
    risk_level          = Column(String(10))       # Low | Medium | High
    model_version       = Column(String(20))
    processing_time_ms  = Column(Float)
    features_json       = Column(Text)             # JSON-serialized features
    shap_json           = Column(Text)             # JSON-serialized SHAP values
    audio_filename      = Column(String(255))
    image_filename      = Column(String(255))
    created_at          = Column(DateTime(timezone=True), server_default=func.now())

    patient             = relationship("Patient", back_populates="predictions")


class User(Base):
    __tablename__ = "users"

    id              = Column(Integer, primary_key=True, index=True)
    username        = Column(String(50), unique=True, index=True, nullable=False)
    email           = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name       = Column(String(100))
    role            = Column(String(20), default="doctor")  # admin | doctor | researcher
    is_active       = Column(Boolean, default=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
