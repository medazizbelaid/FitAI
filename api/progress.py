
import json
from pathlib import Path
from datetime import date

BASE_DIR = Path(__file__).resolve().parent.parent
PROGRESS_FILE = BASE_DIR / "data" / "progress.json"


def load_progress():
    if not PROGRESS_FILE.exists():
        return []

    try:
        with open(PROGRESS_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def save_progress(records):
    PROGRESS_FILE.parent.mkdir(parents=True, exist_ok=True)

    with open(PROGRESS_FILE, "w", encoding="utf-8") as file:
        json.dump(records, file, indent=4)


def add_weight_record(weight):
    if isinstance(weight, bool) or not isinstance(weight, (int, float)):
        raise ValueError("Weight must be a number.")

    if not 20 <= weight <= 500:
        raise ValueError("Weight must be between 20 and 500 kg.")

    records = load_progress()

    record = {
        "date": date.today().isoformat(),
        "weight": round(float(weight), 2)
    }

    records.append(record)
    save_progress(records)

    return record


def get_progress():
    records = load_progress()

    if not records:
        return {
            "records": [],
            "total_change": None,
            "message": "No progress records yet."
        }

    first_weight = records[0]["weight"]
    latest_weight = records[-1]["weight"]

    return {
        "records": records,
        "total_change": round(latest_weight - first_weight, 2),
        "message": "Progress retrieved successfully."
    }
