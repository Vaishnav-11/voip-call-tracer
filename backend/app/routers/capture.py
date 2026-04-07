from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.live_capture import live_capture, get_available_interfaces
from app.services.detection import detect_threats
from app.models.schemas import AnalysisResult
import time

router = APIRouter()

def calculate_risk(detections):
    score = 0
    for det in detections:
        if "VPN" in det: score += 30
        if "Rogue" in det: score += 40
        if "International" in det: score += 50
    return score

class CaptureRequest(BaseModel):
    interface: str = None
    duration: int = 30

class CaptureStatus(BaseModel):
    status: str
    packets_captured: int = 0
    unique_src_ips: int = 0
    unique_dst_ips: int = 0
    call_path: list = []
    elapsed_seconds: float = 0

@router.get("/interfaces")
async def list_interfaces():
    print("Fetching available network interfaces...")
    interfaces = get_available_interfaces()
    print(f"Found interfaces: {interfaces}")
    return {"interfaces": interfaces}

@router.post("/start-capture")
async def start_capture(request: CaptureRequest):
    print(f"Starting capture with interface: {request.interface}, duration: {request.duration}")
    try:
        result = live_capture.start_capture(
            interface=request.interface,
            duration=request.duration
        )
        print(f"Capture result: {result}")
        return result
    except Exception as e:
        print(f"Error starting capture: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/capture-status", response_model=CaptureStatus)
async def get_capture_status():
    stats = live_capture.get_current_stats()
    if stats.get("status") == "no_capture":
        raise HTTPException(status_code=404, detail="No active capture")
    return stats

@router.post("/stop-capture", response_model=AnalysisResult)
async def stop_capture():
    stats = live_capture.stop_capture()
    
    if stats.get("status") == "no_capture":
        raise HTTPException(status_code=404, detail="No capture to stop")
    
    call_path = stats.get("call_path", [])
    detections = detect_threats(call_path)
    risk_score = calculate_risk(detections)
    risk_level = "HIGH" if risk_score >= 70 else "MEDIUM" if risk_score >= 40 else "LOW"
    
    return AnalysisResult(
        case_id="live_capture",
        risk_score=risk_score,
        risk_level=risk_level,
        detections=detections,
        call_path=call_path
    )
