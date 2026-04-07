# VoIP Sentinel - Forensic VoIP Analysis Tool

## Quick Start

### Prerequisites
- Python 3.8+ 
- Node.js 16+

### Backend Setup
```bash
cd voip-sentinel/backend
pip install -r requirements.txt
python main.py
```
Server runs at http://localhost:8000

### Frontend Setup
```bash
cd voip-sentinel/frontend
npm install
npm run dev
```
App runs at http://localhost:5173

## Running Tests
```bash
# Backend tests
cd voip-sentinel/backend
python -m pytest tests/ -v

# Frontend tests  
cd voip-sentinel/frontend
npm run test
```

## API Endpoints
- `POST /api/evidence/upload` - Upload PCAP file
- `POST /api/analysis/analyze` - Analyze PCAP
- `POST /api/investigation/generate-link` - Generate tracking link
- `GET /` - API health check