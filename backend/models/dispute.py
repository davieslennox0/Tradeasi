from pydantic import BaseModel


class DisputeRaise(BaseModel):
    invoice_id: int
    raised_by: str


class EvidenceSubmit(BaseModel):
    party: str  # "seller" or "buyer"
    evidence: str
