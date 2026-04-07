from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import evidence, analysis, investigation, capture

app = FastAPI(title="VoIP Sentinel", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(evidence.router, prefix="/api/evidence", tags=["evidence"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(investigation.router, prefix="/api/investigation", tags=["investigation"])
app.include_router(capture.router, prefix="/api/capture", tags=["capture"])

@app.get("/")
def root():
    return {"message": "VoIP Sentinel API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)