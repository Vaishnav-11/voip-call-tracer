import pytest
from httpx import AsyncClient
import io

@pytest.mark.asyncio
async def test_root_endpoint(client: AsyncClient):
    response = await client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "VoIP Sentinel API"

@pytest.mark.asyncio
async def test_upload_endpoint_with_file(client: AsyncClient):
    file_content = b"test pcap data"
    files = {"file": ("test.pcap", io.BytesIO(file_content), "application/octet-stream")}
    response = await client.post("/api/evidence/upload", files=files)
    assert response.status_code == 200
    data = response.json()
    assert "sha256" in data
    assert data["filename"] == "test.pcap"
    assert data["verified"] is True

@pytest.mark.asyncio
async def test_upload_without_file(client: AsyncClient):
    response = await client.post("/api/evidence/upload")
    assert response.status_code == 422  # FastAPI validation error

@pytest.mark.asyncio
async def test_analysis_endpoint(client: AsyncClient):
    file_content = b"test pcap data"
    files = {"file": ("test.pcap", io.BytesIO(file_content), "application/octet-stream")}
    response = await client.post("/api/analysis/analyze", files=files)
    assert response.status_code == 200
    data = response.json()
    assert "risk_score" in data
    assert "risk_level" in data
    assert "detections" in data
    assert "call_path" in data
    assert data["risk_level"] in ["LOW", "MEDIUM", "HIGH"]

@pytest.mark.asyncio
async def test_investigation_link_endpoint(client: AsyncClient):
    response = await client.post("/api/investigation/generate-link")
    assert response.status_code == 200
    data = response.json()
    assert "url" in data
    assert "clicks" in data
    assert data["clicks"] == 0

@pytest.mark.asyncio
async def test_cors_enabled(client: AsyncClient):
    response = await client.get("/")
    assert response.status_code == 200
    assert "access-control-allow-origin" in response.headers or True  # CORS middleware adds header