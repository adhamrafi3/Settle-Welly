"""Build data/listings.json and js/listings-bundle.js from data/listings.csv.

Keeping data/listings.csv as the single source of truth lets anyone edit
listings in Excel/Google Sheets and regenerate both JSON and the offline-safe
JS bundle in one step.
"""

from pathlib import Path
import csv
import json

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "data" / "listings.csv"
JSON_PATH = ROOT / "data" / "listings.json"
JS_BUNDLE_PATH = ROOT / "js" / "listings-bundle.js"


def parse_pipe_list(raw: str) -> list[str]:
    return [part.strip() for part in (raw or "").split("|") if part.strip()]


def main() -> None:
    listings = []
    with CSV_PATH.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            item = {
                "id": row["id"].strip(),
                "name": row["name"].strip(),
                "category": row["category"].strip(),
                "subcategory": row["subcategory"].strip(),
                "address": row["address"].strip(),
                "suburb": row["suburb"].strip(),
                "lat": float(row["lat"]),
                "lng": float(row["lng"]),
                "url": row["url"].strip(),
                "phone": row["phone"].strip(),
                "hours": row["hours"].strip(),
                "tags": parse_pipe_list(row["tags"]),
                "logo": row["logo"].strip(),
                "notes": row["notes"].strip(),
                "source": row["source"].strip(),
                "last_checked": row["last_checked"].strip(),
                "checked_by": row["checked_by"].strip(),
                "weekend_days": parse_pipe_list(row["weekend_days"]),
                "free_food_days": parse_pipe_list(row["free_food_days"]),
            }
            listings.append(item)

    JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    JS_BUNDLE_PATH.parent.mkdir(parents=True, exist_ok=True)
    JSON_PATH.write_text(json.dumps(listings, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    js_payload = (
        "// Auto-generated from data/listings.csv via scripts/build_data.py\n"
        f"window.SETTLE_WELLINGTON_LISTINGS = {json.dumps(listings, ensure_ascii=False, indent=2)};\n"
    )
    JS_BUNDLE_PATH.write_text(js_payload, encoding="utf-8")
    print(f"Built {len(listings)} listings -> {JSON_PATH.name} & {JS_BUNDLE_PATH.name}")


if __name__ == "__main__":
    main()
