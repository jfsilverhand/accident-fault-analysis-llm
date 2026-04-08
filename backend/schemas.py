from pydantic import BaseModel, Field
from typing import List

class AccidentRequest(BaseModel):
    text: str = Field(..., min_length=10)
    access_code: str = Field(...)  #güvenlik kodu alanı

class FaultModel(BaseModel):
    user: int
    other: int

class AccidentAnalysis(BaseModel):
    summary: str
    type: str
    fault: FaultModel
    justification: str
    confidence: float
    urgency: str
    recommendedActions: List[str]
    riskFlags: List[str]
    legalReference: str