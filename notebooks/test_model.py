import joblib
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

model = joblib.load(BASE_DIR / "models" / "best_model.pkl")

sample = pd.DataFrame([{
    "Gender": 1,
    "Age": 25,
    "Height": 175,
    "Weight": 70,
    "Duration": 30,
    "Heart_Rate": 120,
    "Body_Temp": 39.5
}])

prediction = model.predict(sample)

print("Predicted calories burned:", round(prediction[0], 2))