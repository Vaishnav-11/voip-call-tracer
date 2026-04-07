from fastapi import APIRouter, UploadFile, File
from app.services.pcap_parser import parse_pcap_data
from app.services.detection import detect_threats
from app.models.schemas import AnalysisResult

router = APIRouter()

@router.post("/analyze", response_model=AnalysisResult)
async def analyze_pcap(file: UploadFile = File(...)):
    content = await file.read()
    metadata = parse_pcap_data(content)
    detections = detect_threats(metadata)
    risk_score = calculate_risk(detections)
    risk_level = "HIGH" if risk_score >= 70 else "MEDIUM" if risk_score >= 40 else "LOW"
    return AnalysisResult(case_id="temp", risk_score=risk_score, risk_level=risk_level, detections=detections, call_path=metadata)

def calculate_risk(detections):
    score = 0
    for det in detections:
        if "VPN" in det: score += 30
        if "Rogue" in det: score += 40
        if "International" in det: score += 50
    return score