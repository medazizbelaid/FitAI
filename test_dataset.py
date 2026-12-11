import pandas as pd

exercise = pd.read_csv("data/exercise.csv")
calories = pd.read_csv("data/calories.csv")

print("Exercise dataset:")
print(exercise.head())

print("\nCalories dataset:")
print(calories.head())

print("\nExercise shape:", exercise.shape)
print("Calories shape:", calories.shape)