import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.neighbors import KNeighborsRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent
df = pd.read_csv(BASE_DIR / "data" / "fitness_data.csv")

encoder = LabelEncoder()
df["Gender"] = encoder.fit_transform(df["Gender"])

X = df.drop(columns=["Calories", "User_ID"])
y = df["Calories"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

models = {
    "Linear Regression": LinearRegression(),
    "Decision Tree": DecisionTreeRegressor(random_state=42),
    "Random Forest": RandomForestRegressor(n_estimators=100, random_state=42),
    "KNN": make_pipeline(StandardScaler(), KNeighborsRegressor(n_neighbors=5))
}

results = []

for name, model in models.items():
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    mae = mean_absolute_error(y_test, predictions)
    mse = mean_squared_error(y_test, predictions)
    rmse = np.sqrt(mse)

    results.append([name, mae, mse, rmse])

    print(f"\n{name}")
    print(f"MAE: {mae:.2f}")
    print(f"MSE: {mse:.2f}")
    print(f"RMSE: {rmse:.2f}")

results_df = pd.DataFrame(
    results, columns=["Model", "MAE", "MSE", "RMSE"]
)

results_df.to_csv(BASE_DIR / "models" / "model_results.csv", index=False)

print("\nComparison:")
print(results_df.sort_values("MAE"))

best_model_name = results_df.loc[results_df["MAE"].idxmin(), "Model"]
best_model = models[best_model_name]

joblib.dump(best_model, BASE_DIR / "models" / "best_model.pkl")
joblib.dump(encoder, BASE_DIR / "models" / "gender_encoder.pkl")

print(f"\nBest model saved: {best_model_name}")