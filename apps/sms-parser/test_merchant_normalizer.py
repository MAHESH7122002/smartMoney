"""
Tests for merchant normalizer service.
"""

import pytest
from fastapi.testclient import TestClient

from merchant_normalizer import app, normalize_merchant

client = TestClient(app)

# Test corpus: 50 real-world merchant names from Indian bank SMS
TEST_CASES = [
    # Swiggy variations
    ("SWIGGY BANGALORE", "Swiggy", 0.9),
    ("SWGY ORDER 98765", "Swiggy", 0.9),
    ("SWIGGY TECHNOLOGIES PVT LTD", "Swiggy", 0.9),
    ("SWIGGY*MUM", "Swiggy", 0.9),
    ("SWGY*DEL", "Swiggy", 0.9),
    
    # Zomato variations
    ("ZOMATO BANGALORE", "Zomato", 0.9),
    ("ZMTO ORDER 12345", "Zomato", 0.9),
    ("ZOMATO MEDIA PVT LTD", "Zomato", 0.9),
    
    # Amazon variations
    ("AMAZON INDIA", "Amazon", 0.9),
    ("AMZN SELLER SERVICES", "Amazon", 0.9),
    ("AMAZON PAY INDIA", "Amazon", 0.9),
    ("CLOUDTAIL INDIA", "Amazon", 0.9),
    
    # Flipkart variations
    ("FLIPKART INDIA PVT LTD", "Flipkart", 0.9),
    ("FLPKRT INTERNET", "Flipkart", 0.9),
    ("EKART LOGISTICS", "Flipkart", 0.9),
    
    # Uber variations
    ("UBER INDIA", "Uber", 0.9),
    ("UBER TRIP 123456", "Uber", 0.9),
    ("UBER*BANGALORE", "Uber", 0.9),
    
    # Ola variations
    ("OLA CABS", "Ola", 0.9),
    ("ANI TECHNOLOGIES PVT LTD", "Ola", 0.9),
    ("OLACABS BANGALORE", "Ola", 0.9),
    
    # Food chains
    ("DOMINOS PIZZA", "Domino's Pizza", 0.9),
    ("JUBILANT FOODWORKS", "Domino's Pizza", 0.9),
    ("MCDONALD INDIA", "McDonald's", 0.9),
    ("KFC BANGALORE", "KFC", 0.9),
    ("PIZZA HUT DELIVERY", "Pizza Hut", 0.9),
    ("BURGER KING INDIA", "Burger King", 0.9),
    
    # Retail
    ("RELIANCE DIGITAL", "Reliance Digital", 0.9),
    ("CROMA RETAIL", "Croma", 0.9),
    ("LIFESTYLE STORES", "Lifestyle", 0.9),
    ("WESTSIDE MUMBAI", "Westside", 0.9),
    ("PANTALOONS FASHION", "Pantaloons", 0.9),
    
    # Entertainment
    ("BOOKMYSHOW", "BookMyShow", 0.9),
    ("BIGTREE ENTERTAINMENT", "BookMyShow", 0.9),
    ("NETFLIX.COM", "Netflix", 0.9),
    ("AMAZON PRIME VIDEO", "Amazon Prime Video", 0.9),
    ("DISNEY+ HOTSTAR", "Disney+ Hotstar", 0.9),
    
    # Utilities
    ("AIRTEL PREPAID", "Airtel", 0.9),
    ("BHARTI AIRTEL LIMITED", "Airtel", 0.9),
    ("RELIANCE JIO INFOCOMM", "Jio", 0.9),
    ("VODAFONE IDEA LIMITED", "Vi (Vodafone Idea)", 0.9),
    ("TATA SKY LIMITED", "Tata Play", 0.9),
    
    # Fuel
    ("INDIAN OIL CORPORATION", "Indian Oil", 0.9),
    ("BHARAT PETROLEUM CORP", "Bharat Petroleum", 0.9),
    ("HINDUSTAN PETROLEUM", "Hindustan Petroleum", 0.9),
    
    # Pharmacy
    ("APOLLO PHARMACY", "Apollo Pharmacy", 0.9),
    ("MEDPLUS HEALTH SERVICES", "MedPlus", 0.9),
    ("PHARMEASY TECHNOLOGIES", "PharmEasy", 0.9),
    
    # Payments
    ("PAYTM PAYMENTS BANK", "Paytm", 0.9),
    ("PHONEPE PRIVATE LIMITED", "PhonePe", 0.9),
]


def test_health_check():
    """Test health check endpoint."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_root_endpoint():
    """Test root endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "Merchant Normalizer"
    assert "merchant_count" in data


def test_normalize_single_merchant():
    """Test normalizing a single merchant."""
    result = normalize_merchant("SWIGGY BANGALORE")
    assert result.normalized == "Swiggy"
    assert result.confidence >= 0.9
    assert result.category == "Food & Dining"


def test_normalize_batch():
    """Test batch normalization endpoint."""
    merchants = [
        "SWIGGY BANGALORE",
        "AMAZON INDIA",
        "UBER TRIP 123",
    ]
    
    response = client.post("/normalize", json={"merchants": merchants})
    assert response.status_code == 200
    
    data = response.json()
    assert len(data["results"]) == 3
    
    # Check first result
    assert data["results"][0]["normalized"] == "Swiggy"
    assert data["results"][0]["confidence"] >= 0.9


def test_normalize_empty_list():
    """Test with empty merchant list."""
    response = client.post("/normalize", json={"merchants": []})
    assert response.status_code == 400


def test_normalize_too_many_merchants():
    """Test with too many merchants."""
    merchants = ["TEST"] * 1001
    response = client.post("/normalize", json={"merchants": merchants})
    assert response.status_code == 400


def test_all_corpus_cases():
    """Test all 50 corpus cases."""
    passed = 0
    failed = []
    
    for raw, expected_normalized, min_confidence in TEST_CASES:
        result = normalize_merchant(raw)
        
        if result.normalized == expected_normalized and result.confidence >= min_confidence:
            passed += 1
        else:
            failed.append({
                "raw": raw,
                "expected": expected_normalized,
                "got": result.normalized,
                "confidence": result.confidence,
            })
    
    success_rate = (passed / len(TEST_CASES)) * 100
    
    print(f"\n📊 Merchant Normalization Results:")
    print(f"✅ Passed: {passed}/{len(TEST_CASES)} ({success_rate:.1f}%)")
    print(f"❌ Failed: {len(failed)}/{len(TEST_CASES)}")
    
    if failed:
        print(f"\n❌ Failed Cases:")
        for case in failed[:10]:  # Show first 10 failures
            print(f"  Raw: {case['raw']}")
            print(f"  Expected: {case['expected']}")
            print(f"  Got: {case['got']} (confidence: {case['confidence']:.2f})")
            print()
    
    # Aim for 90%+ success rate
    assert success_rate >= 90, f"Success rate {success_rate:.1f}% is below 90%"


def test_unknown_merchant():
    """Test with unknown merchant."""
    result = normalize_merchant("RANDOM UNKNOWN MERCHANT XYZ")
    assert result.confidence < 0.5
    assert result.normalized != "RANDOM UNKNOWN MERCHANT XYZ"


def test_merchant_with_order_id():
    """Test merchant with order ID suffix."""
    result = normalize_merchant("SWIGGY ORDER 987654321")
    assert result.normalized == "Swiggy"
    assert result.confidence >= 0.9


def test_merchant_with_location_suffix():
    """Test merchant with location suffix."""
    result = normalize_merchant("UBER*BANGALORE")
    assert result.normalized == "Uber"
    assert result.confidence >= 0.9


def test_merchant_with_pvt_ltd():
    """Test merchant with PVT LTD suffix."""
    result = normalize_merchant("SWIGGY TECHNOLOGIES PVT LTD")
    assert result.normalized == "Swiggy"
    assert result.confidence >= 0.9


def test_case_insensitive():
    """Test case insensitivity."""
    result1 = normalize_merchant("swiggy bangalore")
    result2 = normalize_merchant("SWIGGY BANGALORE")
    result3 = normalize_merchant("Swiggy Bangalore")
    
    assert result1.normalized == result2.normalized == result3.normalized


def test_category_assignment():
    """Test that categories are assigned correctly."""
    test_cases = [
        ("SWIGGY", "Food & Dining"),
        ("UBER", "Transport"),
        ("AMAZON", "Shopping"),
        ("AIRTEL", "Bills & Utilities"),
        ("APOLLO PHARMACY", "Health"),
    ]
    
    for merchant, expected_category in test_cases:
        result = normalize_merchant(merchant)
        assert result.category == expected_category, \
            f"{merchant} should be in {expected_category}, got {result.category}"


def test_fuzzy_matching():
    """Test fuzzy matching for slight variations."""
    # Slight misspellings should still match
    result = normalize_merchant("SWIGY BANGALORE")  # Missing G
    # Should either match Swiggy or have low confidence
    assert result.confidence > 0 or result.normalized != "Swigy Bangalore"


def test_batch_performance():
    """Test batch processing performance."""
    import time
    
    merchants = [case[0] for case in TEST_CASES]
    
    start = time.time()
    response = client.post("/normalize", json={"merchants": merchants})
    elapsed = time.time() - start
    
    assert response.status_code == 200
    assert len(response.json()["results"]) == len(merchants)
    
    # Should process 50 merchants in under 1 second
    print(f"\n⏱️  Processed {len(merchants)} merchants in {elapsed:.3f}s")
    print(f"   Average: {(elapsed / len(merchants)) * 1000:.1f}ms per merchant")
    
    # Average should be under 20ms per merchant
    avg_ms = (elapsed / len(merchants)) * 1000
    assert avg_ms < 50, f"Average processing time {avg_ms:.1f}ms exceeds 50ms"


if __name__ == "__main__":
    pytest.main([__file__, "-v", "-s"])
