import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
df = pd.read_csv(BASE_DIR / "data" / "fitness_data.csv")

# Convert Gender into numbers
encoder = LabelEncoder()
df["Gender"] = encoder.fit_transform(df["Gender"])

# Features and target
X = df.drop(columns=["Calories", "User_ID"])
y = df["Calories"]

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("Training samples:", X_train.shape[0])
print("Testing samples:", X_test.shape[0])
print("Features:", list(X.columns))