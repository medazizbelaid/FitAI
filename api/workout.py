
def generate_workout(goal, level, days_per_week):

    if goal.lower() not in ["lose weight", "maintain", "gain muscle"]:
        raise ValueError("Invalid fitness goal.")

    if level.lower() not in ["beginner", "intermediate", "advanced"]:
        raise ValueError("Invalid training level.")

    if days_per_week < 1 or days_per_week > 7:
        raise ValueError("Training days must be between 1 and 7.")

    workouts = {
        "lose weight": {
            "beginner": [
                "Full Body Workout",
                "Cardio + Core",
                "Full Body Workout"
            ],
            "intermediate": [
                "Upper Body + Cardio",
                "Lower Body",
                "Cardio + Core",
                "Full Body Workout"
            ],
            "advanced": [
                "Push + Cardio",
                "Pull",
                "Legs",
                "Cardio + Core",
                "Upper Body",
                "Lower Body"
            ]
        },

        "gain muscle": {
            "beginner": [
                "Full Body Workout",
                "Rest",
                "Full Body Workout",
                "Rest",
                "Full Body Workout"
            ],
            "intermediate": [
                "Push Day",
                "Pull Day",
                "Rest",
                "Leg Day",
                "Upper Body",
                "Rest",
                "Lower Body"
            ],
            "advanced": [
                "Push Day",
                "Pull Day",
                "Leg Day",
                "Rest",
                "Push Day",
                "Pull Day",
                "Leg Day"
            ]
        },

        "maintain": {
            "beginner": [
                "Full Body Workout",
                "Cardio",
                "Rest",
                "Full Body Workout",
                "Cardio"
            ],
            "intermediate": [
                "Upper Body",
                "Lower Body",
                "Cardio",
                "Rest",
                "Full Body Workout"
            ],
            "advanced": [
                "Push Day",
                "Pull Day",
                "Leg Day",
                "Cardio",
                "Upper Body",
                "Rest",
                "Lower Body"
            ]
        }
    }

    plan = workouts[goal.lower()][level.lower()]

    # Select the requested number of training days.
    # Rest days are excluded.
    training_days = [day for day in plan if day != "Rest"]

    selected_days = training_days[:days_per_week]

    return {
        "goal": goal,
        "level": level,
        "days_per_week": days_per_week,
        "workout_plan": selected_days
    }
