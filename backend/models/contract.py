from pydantic import BaseModel, Field


class ContractDeploy(BaseModel):
    payer: str
    payee: str  # @handle or 0x address
    price_per_unit: float = Field(gt=0)
    max_units_per_cycle: int = Field(gt=0)
    cycle_seconds: int = Field(gt=0)
    description: str = ""
    chain_id: int | None = None


class ContractExecute(BaseModel):
    units: int = Field(gt=0)


class PaymentSend(BaseModel):
    sender: str
    recipient: str  # @handle or 0x address
    amount_usdc: float = Field(gt=0)
    recipient_currency: str = "USDC"
    reference: str = ""
