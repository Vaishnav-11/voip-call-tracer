from fastapi import APIRouter
from app.models.schemas import InvestigationLink
import uuid

router = APIRouter()

@router.post("/generate-link", response_model=InvestigationLink)
async def generate_investigation_link():
    link_id = str(uuid.uuid4())
    url = f"http://localhost:8000/investigate/{link_id}"
    return InvestigationLink(url=url, clicks=0)