"""
Merchant name normalization service for Indian bank SMS messages.
Handles messy merchant names like "SWGY ORDER 98765" → "Swiggy"
"""

import json
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import spacy
from fastapi import FastAPI, HTTPException
from fuzzywuzzy import fuzz
from pydantic import BaseModel

# Load spaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Downloading spaCy model...")
    import subprocess
    subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")

# Load merchant map
MERCHANT_MAP_PATH = Path(__file__).parent / "merchant_map.json"
with open(MERCHANT_MAP_PATH, "r", encoding="utf-8") as f:
    MERCHANT_MAP = json.load(f)

# Build flat lookup for fast matching
MERCHANT_LOOKUP: Dict[str, Dict[str, str]] = {}
for category_data in MERCHANT_MAP.values():
    for merchant_key, merchant_data in category_data.items():
        for pattern in merchant_data["patterns"]:
            MERCHANT_LOOKUP[pattern.upper()] = {
                "normalized": merchant_data["normalized"],
                "category": merchant_data.get("category", "Others"),
            }

# Common suffixes to strip
SUFFIX_PATTERNS = [
    r"\s+PVT\.?\s*LTD\.?",
    r"\s+PRIVATE\s+LIMITED",
    r"\s+LTD\.?",
    r"\s+LIMITED",
    r"\s+TECHNOLOGIES",
    r"\s+TECH",
    r"\s+INDIA",
    r"\s+INC\.?",
    r"\s+CORP\.?",
    r"\s+CORPORATION",
    r"\s+ENTERPRISES",
    r"\s+SERVICES",
    r"\s+SOLUTIONS",
    r"\s+SYSTEMS",
    r"\s+RETAIL",
    r"\s+STORES?",
    r"\s+MEDIA",
    r"\s+ENTERTAINMENT",
    r"\s+DIGITAL",
    r"\s+ONLINE",
    r"\s+ORDER\s+\d+",
    r"\s+TXN\s+\d+",
    r"\s+TRANSACTION\s+\d+",
    r"\*\w+",  # Remove asterisk suffixes like *MUM, *DEL
    r"\s+\d{4,}",  # Remove trailing numbers (order IDs)
]

SUFFIX_REGEX = re.compile("|".join(SUFFIX_PATTERNS), re.IGNORECASE)

# FastAPI app
app = FastAPI(title="Merchant Normalizer", version="1.0.0")


class NormalizeRequest(BaseModel):
    merchants: List[str]


class NormalizeResult(BaseModel):
    raw: str
    normalized: str
    confidence: float
    category: Optional[str] = None


class NormalizeResponse(BaseModel):
    results: List[NormalizeResult]


def clean_merchant_name(raw: str) -> str:
    """
    Clean merchant name by removing common suffixes and noise.
    """
    cleaned = raw.strip().upper()
    
    # Remove common suffixes
    cleaned = SUFFIX_REGEX.sub("", cleaned)
    
    # Remove extra whitespace
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    
    return cleaned


def rule_based_normalize(raw: str) -> Optional[Tuple[str, str, float]]:
    """
    Rule-based normalization using merchant_map.json.
    Returns (normalized_name, category, confidence) or None.
    """
    cleaned = clean_merchant_name(raw)
    
    # Exact match
    if cleaned in MERCHANT_LOOKUP:
        merchant_data = MERCHANT_LOOKUP[cleaned]
        return (
            merchant_data["normalized"],
            merchant_data["category"],
            1.0,
        )
    
    # Partial match - check if cleaned name contains any pattern
    for pattern, merchant_data in MERCHANT_LOOKUP.items():
        if pattern in cleaned or cleaned in pattern:
            return (
                merchant_data["normalized"],
                merchant_data["category"],
                0.9,
            )
    
    return None


def spacy_ner_normalize(raw: str) -> Optional[Tuple[str, Optional[str], float]]:
    """
    Use spaCy NER to extract organization name and fuzzy match against merchant map.
    Returns (normalized_name, category, confidence) or None.
    """
    doc = nlp(raw)
    
    # Extract ORG entities
    org_entities = [ent.text for ent in doc.ents if ent.label_ == "ORG"]
    
    if not org_entities:
        return None
    
    # Take the first (usually most prominent) organization
    org_name = org_entities[0].upper()
    
    # Fuzzy match against merchant map
    best_match = None
    best_score = 0
    
    for pattern, merchant_data in MERCHANT_LOOKUP.items():
        score = fuzz.ratio(org_name, pattern)
        if score > best_score:
            best_score = score
            best_match = merchant_data
    
    # Only return if confidence is reasonable
    if best_score >= 70:
        confidence = best_score / 100.0
        return (
            best_match["normalized"],
            best_match["category"],
            confidence * 0.8,  # Reduce confidence for fuzzy matches
        )
    
    return None


def normalize_merchant(raw: str) -> NormalizeResult:
    """
    Normalize a single merchant name.
    Tries rule-based first, then spaCy NER fallback.
    """
    # Try rule-based normalization first (fast)
    result = rule_based_normalize(raw)
    
    if result:
        normalized, category, confidence = result
        return NormalizeResult(
            raw=raw,
            normalized=normalized,
            confidence=confidence,
            category=category,
        )
    
    # Fallback to spaCy NER (slower)
    result = spacy_ner_normalize(raw)
    
    if result:
        normalized, category, confidence = result
        return NormalizeResult(
            raw=raw,
            normalized=normalized,
            confidence=confidence,
            category=category,
        )
    
    # No match found - return cleaned version
    cleaned = clean_merchant_name(raw)
    return NormalizeResult(
        raw=raw,
        normalized=cleaned.title() if cleaned else "Unknown Merchant",
        confidence=0.3,
        category=None,
    )


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "merchant-normalizer"}


@app.post("/normalize", response_model=NormalizeResponse)
async def normalize_merchants(request: NormalizeRequest):
    """
    Normalize a batch of merchant names.
    
    Example:
    ```
    POST /normalize
    {
      "merchants": ["SWGY ORDER 98765", "AMAZON INDIA", "UBER TRIP"]
    }
    ```
    """
    if not request.merchants:
        raise HTTPException(status_code=400, detail="merchants list cannot be empty")
    
    if len(request.merchants) > 1000:
        raise HTTPException(
            status_code=400,
            detail="Maximum 1000 merchants per request"
        )
    
    results = [normalize_merchant(merchant) for merchant in request.merchants]
    
    return NormalizeResponse(results=results)


@app.get("/")
async def root():
    """Root endpoint with API info."""
    return {
        "service": "Merchant Normalizer",
        "version": "1.0.0",
        "endpoints": {
            "POST /normalize": "Normalize merchant names",
            "GET /health": "Health check",
        },
        "merchant_count": len(MERCHANT_LOOKUP),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
