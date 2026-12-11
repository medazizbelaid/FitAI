
def calculate_nutrition(age, gender, height, weight, activity_level, goal):

    # Validate inputs
    if age < 18 or age > 100:
        raise ValueError("Age must be between 18 and 100.")

    if height <= 0 or weight <= 0:
        raise ValueError("Height and weight must be positive.")

    if gender.lower() not in ["male", "female"]:
        raise ValueError("Gender must be male or female.")

    if goal.lower() not in ["lose weight", "maintain", "gain muscle"]:
        raise ValueError("Invalid fitness goal.")

    # Basal Metabolic Rate (Mifflin-St Jeor)
    if gender.lower() == "male":
        bmr = 10 * weight + 6.25 * height - 5 * age + 5
    else:
        bmr = 10 * weight + 6.25 * height - 5 * age - 161

    # Activity level
    activity_factors = {
        "low": 1.2,
        "moderate": 1.55,
        "high": 1.725
    }

    if activity_level.lower() not in activity_factors:
        raise ValueError("Invalid activity level.")

    maintenance_calories = bmr * activity_factors[activity_level.lower()]

    # Fitness goal
    if goal.lower() == "lose weight":
        daily_calories = maintenance_calories - 300
    elif goal.lower() == "gain muscle":
        daily_calories = maintenance_calories + 300
    else:
        daily_calories = maintenance_calories

    # Macronutrients
    protein = weight * 1.8

    # Fats = 25% of daily calories
    fats = (daily_calories * 0.25) / 9

    # Remaining calories go to carbohydrates
    remaining_calories = daily_calories - (protein * 4) - (fats * 9)
    carbs = remaining_calories / 4

    if carbs < 0:
        raise ValueError("Calorie target is too low for these macro estimates.")

    # Hydration estimate
    water = weight * 35

    return {
        "bmr": round(bmr),
        "maintenance_calories": round(maintenance_calories),
        "daily_calories": round(daily_calories),
        "protein_g": round(protein),
        "carbs_g": round(carbs),
        "fats_g": round(fats),
        "water_ml": round(water)
    }
