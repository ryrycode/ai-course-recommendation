
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from database.dependencies import get_db
from dependencies.auth import require_roles
from models.setting import Setting


router = APIRouter(
    prefix="/settings",
    tags=["Settings"]
)


class SettingsUpdate(BaseModel):
    platform_name: str
    platform_email: EmailStr
    assessment_enabled: bool
    maintenance_mode: bool


DEFAULT_SETTINGS = {
    "platform_name": "Thinker",
    "platform_email": "admin@thinker.com",
    "assessment_enabled": "true",
    "maintenance_mode": "false",
}


def get_setting_value(db: Session, key: str):
    setting = db.query(Setting).filter(
        Setting.key == key
    ).first()

    if setting:
        return setting.value

    return DEFAULT_SETTINGS[key]


# Public endpoint: students can check platform availability.
@router.get("/maintenance-status")
def get_maintenance_status(
    db: Session = Depends(get_db)
):
    return {
        "maintenance_mode": get_setting_value(
            db, "maintenance_mode"
        ).lower() == "true",
        "platform_name": get_setting_value(
            db, "platform_name"
        )
    }


# Super Admin: retrieve all platform settings.
@router.get("/")
def get_settings(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    return {
        "platform_name": get_setting_value(db, "platform_name"),
        "platform_email": get_setting_value(db, "platform_email"),
        "assessment_enabled": get_setting_value(
            db, "assessment_enabled"
        ).lower() == "true",
        "maintenance_mode": get_setting_value(
            db, "maintenance_mode"
        ).lower() == "true",
    }


# Super Admin: update platform settings.
@router.put("/")
def update_settings(
    data: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    settings_data = {
        "platform_name": data.platform_name.strip(),
        "platform_email": str(data.platform_email),
        "assessment_enabled": str(data.assessment_enabled).lower(),
        "maintenance_mode": str(data.maintenance_mode).lower(),
    }

    if not settings_data["platform_name"]:
        raise HTTPException(
            status_code=400,
            detail="Platform name is required."
        )

    try:
        for key, value in settings_data.items():
            setting = db.query(Setting).filter(
                Setting.key == key
            ).first()

            if setting:
                setting.value = value
            else:
                db.add(
                    Setting(key=key, value=value)
                )

        db.commit()

        return {
            "message": "Settings saved successfully."
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to save platform settings."
        )
