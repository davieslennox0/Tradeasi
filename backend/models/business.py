from pydantic import BaseModel, Field


class BusinessRegister(BaseModel):
    handle: str = Field(min_length=3, max_length=32, pattern=r"^[a-z0-9\-]+$")
    name: str = Field(min_length=1, max_length=128)
    business_type: str = "trading"
    country: str = "UAE"
    home_currency: str = "AED"
    access_code: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")
    address: str | None = None  # wallet address; generated if absent (demo mode)


class BusinessLogin(BaseModel):
    handle: str
    access_code: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")


class TierUpdate(BaseModel):
    tier: str = Field(pattern=r"^(starter|growth|enterprise)$")


class SettingsUpdate(BaseModel):
    auto_sweep: bool | None = None
    home_currency: str | None = None
