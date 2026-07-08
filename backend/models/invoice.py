from pydantic import BaseModel, Field


class InvoiceCreate(BaseModel):
    seller: str
    buyer: str  # @handle or 0x address
    amount: float = Field(gt=0)
    collateral: float = Field(ge=0)
    deadline: float  # unix timestamp
    description: str = ""
    chain_id: int | None = None  # on-chain invoice id if created via wallet
