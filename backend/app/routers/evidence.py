from fastapi import APIRouter, UploadFile, File
from app.services.integrity import calculate_sha256
from app.models.schemas import Evidence

router = APIRouter()

@router.post("/upload", response_model=Evidence)
async def upload_pcap(file: UploadFile = File(...)):
    content = await file.read()
    sha256 = calculate_sha256(content)
    evidence = Evidence(id="temp", sha256=sha256, filename=file.filename, verified=True)
    return evidence