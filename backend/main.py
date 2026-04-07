from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas import AccidentRequest, AccidentAnalysis
from llm_service import LLMService

app = FastAPI(title="Accident Fault Analysis API")
llm_service = LLMService()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "online", "message": "Accident Fault Analysis API is running"}

@app.post("/analyze", response_model=AccidentAnalysis)
async def analyze_route(request: AccidentRequest):
    try:
        analysis = await llm_service.analyze_accident(request.text)
        return analysis
    except ValueError as ve:
        raise HTTPException(status_code=422, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sunucu Hatası: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    # reload=True eklendi: Geliştirme sırasında kod değiştikçe sunucu otomatik yenilenir.
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)