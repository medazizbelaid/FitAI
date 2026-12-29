
from pathlib import Path

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import joblib
import pandas as pd

from api.nutrition import calculate_nutrition
from api.workout import generate_workout
from api.progress import add_weight_record, get_progress


# Project directories
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
MODEL_PATH = BASE_DIR / "models" / "best_model.pkl"

# Flask application
app = Flask(
    __name__,
    static_folder=str(FRONTEND_DIR),
    static_url_path=""
)

CORS(app)

# Load machine learning model
model = joblib.load(MODEL_PATH)


# -------------------------
# FRONTEND
# -------------------------

@app.route("/")
def home():
    return send_from_directory(FRONTEND_DIR, "index.html")


# -------------------------
# CALORIE PREDICTION
# -------------------------

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        required_fields = [
            "Gender", "Age", "Height", "Weight",
            "Duration", "Heart_Rate", "Body_Temp"
        ]

        if not data or not all(field in data for field in required_fields):
            return jsonify({"error": "Missing required fields."}), 400

        input_data = pd.DataFrame([{
            field: float(data[field]) for field in required_fields
        }])

        if not all(value == value for value in input_data.iloc[0]):
            return jsonify({"error": "Invalid numeric values."}), 400

        prediction = model.predict(input_data)

        return jsonify({
            "predicted_calories": round(float(prediction[0]), 2)
        })

    except (TypeError, ValueError):
        return jsonify({"error": "Please provide valid numeric values."}), 400

    except Exception as error:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "Prediction failed."}), 500


# -------------------------
# NUTRITION
# -------------------------

@app.route("/nutrition", methods=["POST"])
def nutrition():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "Missing request data."}), 400

        result = calculate_nutrition(
            age=int(data["age"]),
            gender=data["gender"],
            height=float(data["height"]),
            weight=float(data["weight"]),
            activity_level=data["activity_level"],
            goal=data["goal"]
        )

        return jsonify(result)

    except (KeyError, TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        app.logger.exception("Nutrition calculation failed")
        return jsonify({"error": "Nutrition calculation failed."}), 500


# -------------------------
# WORKOUT
# -------------------------

@app.route("/workout", methods=["POST"])
def workout():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "Missing request data."}), 400

        result = generate_workout(
            goal=data["goal"],
            level=data["level"],
            days_per_week=int(data["days_per_week"])
        )

        return jsonify(result)

    except (KeyError, TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        app.logger.exception("Workout generation failed")
        return jsonify({"error": "Workout generation failed."}), 500


# -------------------------
# PROGRESS
# -------------------------

@app.route("/progress", methods=["GET"])
def progress():
    try:
        return jsonify(get_progress())

    except Exception:
        app.logger.exception("Could not retrieve progress")
        return jsonify({"error": "Could not retrieve progress."}), 500


@app.route("/progress", methods=["POST"])
def add_progress():
    try:
        data = request.get_json()

        if not data or "weight" not in data:
            return jsonify({"error": "Please provide your weight."}), 400

        record = add_weight_record(data["weight"])

        return jsonify({
            "message": "Weight recorded successfully.",
            "record": record
        }), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        app.logger.exception("Could not save progress")
        return jsonify({"error": "Could not save progress."}), 500


# -------------------------
# HEALTH CHECK
# -------------------------

@app.route("/api/health")
def health():
    return jsonify({"message": "FitAI API is running!"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
