from pydantic import BaseModel, Field
from typing import List

class AccidentRequest(BaseModel):
    # Frontend ile uyumlu 'text' alanı
    text: str = Field(..., min_length=10)

class FaultModel(BaseModel):
    user: int
    other: int

class AccidentAnalysis(BaseModel):
    summary: str
    type: str
    fault: FaultModel
    justification: str  # Yeni: Kusur oranının hukuki gerekçesi
    confidence: float
    urgency: str
    recommendedActions: List[str]
    riskFlags: List[str]
    legalReference: str