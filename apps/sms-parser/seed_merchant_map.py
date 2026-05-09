"""
Seeder script to build merchant_map.json from a list of known Indian brands.
This script helps maintain and expand the merchant database.
"""

import json
from pathlib import Path
from typing import Dict, List

# Known Indian brands organized by category
INDIAN_BRANDS = {
    "food_delivery": [
        {
            "key": "swiggy",
            "normalized": "Swiggy",
            "patterns": ["SWIGGY", "SWGY", "SWIGGY TECHNOLOGIES", "SWIGGY*"],
            "category": "Food & Dining",
        },
        {
            "key": "zomato",
            "normalized": "Zomato",
            "patterns": ["ZOMATO", "ZMTO", "ZOMATO MEDIA", "ZOMATO*"],
            "category": "Food & Dining",
        },
    ],
    "ride_sharing": [
        {
            "key": "uber",
            "normalized": "Uber",
            "patterns": ["UBER", "UBER INDIA", "UBER TRIP", "UBER*"],
            "category": "Transport",
        },
        {
            "key": "ola",
            "normalized": "Ola",
            "patterns": ["OLA", "OLA CABS", "ANI TECHNOLOGIES", "OLACABS"],
            "category": "Transport",
        },
    ],
    "ecommerce": [
        {
            "key": "amazon",
            "normalized": "Amazon",
            "patterns": ["AMAZON", "AMZN", "AMAZON INDIA", "AMAZON PAY", "CLOUDTAIL"],
            "category": "Shopping",
        },
        {
            "key": "flipkart",
            "normalized": "Flipkart",
            "patterns": ["FLIPKART", "FLPKRT", "FLIPKART INDIA", "EKART"],
            "category": "Shopping",
        },
    ],
}


def build_merchant_map(brands: Dict[str, List[Dict]]) -> Dict:
    """
    Build merchant_map.json structure from brand list.
    """
    merchant_map = {}
    
    for category, merchants in brands.items():
        merchant_map[category] = {}
        
        for merchant in merchants:
            merchant_map[category][merchant["key"]] = {
                "patterns": merchant["patterns"],
                "normalized": merchant["normalized"],
                "category": merchant["category"],
            }
    
    return merchant_map


def save_merchant_map(merchant_map: Dict, output_path: Path):
    """
    Save merchant map to JSON file with pretty formatting.
    """
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(merchant_map, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Merchant map saved to {output_path}")
    
    # Print statistics
    total_merchants = sum(len(merchants) for merchants in merchant_map.values())
    total_patterns = sum(
        len(merchant["patterns"])
        for category in merchant_map.values()
        for merchant in category.values()
    )
    
    print(f"📊 Statistics:")
    print(f"   Categories: {len(merchant_map)}")
    print(f"   Merchants: {total_merchants}")
    print(f"   Patterns: {total_patterns}")


def add_merchant(
    merchant_map: Dict,
    category: str,
    key: str,
    normalized: str,
    patterns: List[str],
    merchant_category: str,
):
    """
    Add a new merchant to the map.
    """
    if category not in merchant_map:
        merchant_map[category] = {}
    
    merchant_map[category][key] = {
        "patterns": patterns,
        "normalized": normalized,
        "category": merchant_category,
    }
    
    print(f"✅ Added {normalized} to {category}")


def validate_merchant_map(merchant_map: Dict):
    """
    Validate merchant map structure and check for duplicates.
    """
    all_patterns = []
    duplicates = []
    
    for category, merchants in merchant_map.items():
        for merchant_key, merchant_data in merchants.items():
            # Check required fields
            assert "patterns" in merchant_data, f"Missing patterns for {merchant_key}"
            assert "normalized" in merchant_data, f"Missing normalized for {merchant_key}"
            assert "category" in merchant_data, f"Missing category for {merchant_key}"
            
            # Check for duplicate patterns
            for pattern in merchant_data["patterns"]:
                if pattern in all_patterns:
                    duplicates.append(pattern)
                all_patterns.append(pattern)
    
    if duplicates:
        print(f"⚠️  Warning: Duplicate patterns found: {duplicates}")
    else:
        print("✅ No duplicate patterns found")
    
    print(f"✅ Validation passed")


def main():
    """
    Main seeder function.
    """
    print("🌱 Building merchant map...")
    
    # Load existing merchant map if it exists
    output_path = Path(__file__).parent / "merchant_map.json"
    
    if output_path.exists():
        print(f"📂 Loading existing merchant map from {output_path}")
        with open(output_path, "r", encoding="utf-8") as f:
            merchant_map = json.load(f)
    else:
        print("📝 Creating new merchant map")
        merchant_map = build_merchant_map(INDIAN_BRANDS)
    
    # Example: Add a new merchant
    # add_merchant(
    #     merchant_map,
    #     category="food_delivery",
    #     key="dunzo",
    #     normalized="Dunzo",
    #     patterns=["DUNZO", "DUNZO DIGITAL"],
    #     merchant_category="Groceries",
    # )
    
    # Validate
    validate_merchant_map(merchant_map)
    
    # Save
    save_merchant_map(merchant_map, output_path)


if __name__ == "__main__":
    main()
