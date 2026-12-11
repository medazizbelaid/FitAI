import pandas as pd

exercise = pd.read_csv("data/exercise.csv")
calories = pd.read_csv("data/calories.csv")

df = pd.merge(exercise, calories, on="User_ID")

df.to_csv("data/fitness_data.csv", index=False)

print("Dataset merged successfully!")
print("Shape:", df.shape)
print(df.head())
print(df.isnull().sum())