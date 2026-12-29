
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
from pathlib import Path
from api.nutrition import calculate_nutrition
from api.workout import generate_workout
from api.progress import add_weight_record, get_progress

app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent.parent
model = joblib.load(BASE_DIR / "models" / "best_model.pkl")


@app.route("/")
def home():
    return jsonify({"message": "FitAI API is running!"})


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
    except Exception:
        return jsonify({"error": "Prediction failed."}), 500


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
        return jsonify({"error": "Nutrition calculation failed."}), 500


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
        return jsonify({"error": "Workout generation failed."}), 500


@app.route("/progress", methods=["GET"])
def progress():
    return jsonify(get_progress())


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
        return jsonify({"error": "Could not save progress."}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
