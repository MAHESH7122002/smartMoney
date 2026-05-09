from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel
from typing import List, Optional
import os

app = FastAPI(title="Smart Money Assistant - Insights Service")

# Environment variables
API_KEY = os.getenv("INSIGHTS_SERVICE_API_KEY", "dev-api-key")


class CategoryPredictionRequest(BaseModel):
    description: str


class CategoryPrediction(BaseModel):
    category: str
    confidence: float


class CategoryPredictionResponse(BaseModel):
    category: str
    confidence: float
    alternatives: Optional[List[CategoryPrediction]] = None


def verify_api_key(x_api_key: str = Header(...)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "insights-engine"}


@app.post("/predict-category", response_model=CategoryPredictionResponse)
async def predict_category(
    request: CategoryPredictionRequest,
    x_api_key: str = Header(...),
):
    verify_api_key(x_api_key)
    
    # TODO: Implement actual spaCy/fastText prediction
    # This is a placeholder implementation
    description_lower = request.description.lower()
    
    if any(word in description_lower for word in ["food", "restaurant", "cafe", "swiggy", "zomato"]):
        category = "food"
        confidence = 0.92
    elif any(word in description_lower for word in ["uber", "ola", "metro", "bus", "petrol"]):
        category = "transport"
        confidence = 0.88
    elif any(word in description_lower for word in ["amazon", "flipkart", "shopping", "mall"]):
        category = "shopping"
        confidence = 0.85
    else:
        category = "other"
        confidence = 0.65
    
    return CategoryPredictionResponse(
        category=category,
        confidence=confidence,
        alternatives=[
            CategoryPrediction(category="other", confidence=0.35)
        ]
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
