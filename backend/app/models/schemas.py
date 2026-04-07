from pydantic import BaseModel
from typing import List, Optional

class Evidence(BaseModel):
    id: str
    sha256: str
    filename: str
    verified: bool

class CallMetadata(BaseModel):
    ip_src: str
    ip_dst: str
    port_src: int
    port_dst: int
    protocol: str
    timestamp: str

class AnalysisResult(BaseModel):
    case_id: str
    risk_score: int
    risk_level: str
    detections: List[str]
    call_path: List[CallMetadata]

class InvestigationLink(BaseModel):
    url: str
    clicks: int