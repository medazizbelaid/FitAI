
// =========================================================
// FITAI - JAVASCRIPT
// Render deployment configuration
// =========================================================

// Empty string means requests use the same domain as the frontend.
// Works both locally and on Render.
const API_URL = "";

let weightChart = null;


// =========================================================
// GENERAL HELPERS
// =========================================================

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function setButtonLoading(form, loading, loadingText, originalText) {
    if (!form) return;

    const button = form.querySelector('button[type="submit"]');
    if (!button) return;

    const text = button.querySelector(".button-text");

    button.disabled = loading;

    if (text) {
        text.textContent = loading ? loadingText : originalText;
    }
}

function showMessage(element, message, type = "info") {
    if (!element) return;

    element.textContent = message;
    element.classList.remove("message-error", "message-success");

    if (type === "error") {
        element.classList.add("message-error");
    } else if (type === "success") {
        element.classList.add("message-success");
    }
}

async function sendRequest(endpoint, data) {
    let response;

    try {
        response = await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });
    } catch (error) {
        throw new Error(
            "Cannot connect to FitAI. Please check your internet connection."
        );
    }

    let result;

    try {
        result = await response.json();
    } catch (error) {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(result.error || "Something went wrong.");
    }

    return result;
}


// =========================================================
// TODAY'S DATE
// =========================================================

const todayDate = document.getElementById("todayDate");

if (todayDate) {
    todayDate.textContent = new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(new Date());
}


// =========================================================
// MOBILE SIDEBAR
// =========================================================

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const navLinks = document.querySelectorAll(".nav-link");

function closeSidebar() {
    sidebar?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
}

function openSidebar() {
    sidebar?.classList.add("open");
    sidebarOverlay?.classList.add("show");
}

menuToggle?.addEventListener("click", () => {
    if (sidebar?.classList.contains("open")) {
        closeSidebar();
    } else {
        openSidebar();
    }
});

sidebarOverlay?.addEventListener("click", closeSidebar);

const pageTitle = document.getElementById("pageTitle");

const sectionTitles = {
    dashboard: "FitAI Dashboard",
    calories: "Calories Prediction",
    nutrition: "Nutrition Recommendations",
    workout: "Workout Plans",
    progress: "Fitness Progress"
};

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        navLinks.forEach(item => item.classList.remove("active"));
        link.classList.add("active");

        const section = link.dataset.section;

        if (pageTitle) {
            pageTitle.textContent =
                sectionTitles[section] || "FitAI Dashboard";
        }

        closeSidebar();
    });
});


// =========================================================
// NAVIGATION WHILE SCROLLING
// =========================================================

const trackedSections = document.querySelectorAll(".dashboard-section");

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.id;

                navLinks.forEach(link => {
                    const isActive = link.dataset.section === sectionId;
                    link.classList.toggle("active", isActive);
                });

                if (pageTitle) {
                    pageTitle.textContent =
                        sectionTitles[sectionId] || "FitAI Dashboard";
                }
            }
        });
    }, {
        rootMargin: "-20% 0px -65% 0px"
    });

    trackedSections.forEach(section => {
        sectionObserver.observe(section);
    });
}


// =========================================================
// DASHBOARD SEARCH
// =========================================================

const dashboardSearch = document.getElementById("dashboardSearch");

dashboardSearch?.addEventListener("input", function() {
    const query = this.value.trim().toLowerCase();

    const sections = document.querySelectorAll(".dashboard-section");

    sections.forEach(section => {
        const searchableText = section.textContent.toLowerCase();

        section.classList.toggle(
            "search-hidden",
            query !== "" && !searchableText.includes(query)
        );
    });

    navLinks.forEach(link => {
        const section = document.getElementById(link.dataset.section);

        if (!section) return;

        link.classList.toggle(
            "search-hidden",
            query !== "" && section.classList.contains("search-hidden")
        );
    });
});


// =========================================================
// WATER TRACKER - LOCAL STORAGE
// =========================================================

const waterCountElement = document.getElementById("waterCount");
const waterFill = document.getElementById("waterFill");
const overviewWater = document.getElementById("overviewWater");
const addWaterButton = document.getElementById("addWater");

const WATER_STORAGE_KEY = "fitaiWaterTracker";

function getTodayKey() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function loadWaterCount() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(WATER_STORAGE_KEY)
        );

        if (!saved || saved.date !== getTodayKey()) {
            return 0;
        }

        return Math.min(8, Math.max(0, Number(saved.count) || 0));
    } catch (error) {
        return 0;
    }
}

let waterCount = loadWaterCount();

function updateWaterDisplay() {
    if (waterCountElement) {
        waterCountElement.textContent = waterCount;
    }

    if (overviewWater) {
        overviewWater.textContent = `${waterCount}/8`;
    }

    if (waterFill) {
        waterFill.style.width = `${(waterCount / 8) * 100}%`;
    }

    try {
        localStorage.setItem(
            WATER_STORAGE_KEY,
            JSON.stringify({
                date: getTodayKey(),
                count: waterCount
            })
        );
    } catch (error) {
        console.warn("Could not save water intake locally.");
    }
}

addWaterButton?.addEventListener("click", () => {
    if (waterCount >= 8) return;

    waterCount += 1;
    updateWaterDisplay();
});

updateWaterDisplay();


// =========================================================
// 1. CALORIES PREDICTION
// =========================================================

const fitnessForm = document.getElementById("fitnessForm");
const calorieNumber = document.getElementById("calorieNumber");
const calorieDonut = document.getElementById("calorieDonut");
const calorieResultTitle = document.getElementById("calorieResultTitle");
const calorieResult = document.getElementById("result");
const overviewCalories = document.getElementById("overviewCalories");

fitnessForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!fitnessForm.reportValidity()) return;

    setButtonLoading(
        fitnessForm,
        true,
        "Predicting...",
        "Predict calories"
    );

    showMessage(calorieResult, "Your prediction is being calculated...");

    const data = {
        Gender: Number(document.getElementById("gender")?.value),
        Age: Number(document.getElementById("age")?.value),
        Height: Number(document.getElementById("height")?.value),
        Weight: Number(document.getElementById("weight")?.value),
        Duration: Number(document.getElementById("duration")?.value),
        Heart_Rate: Number(document.getElementById("heartRate")?.value),
        Body_Temp: Number(document.getElementById("bodyTemp")?.value)
    };

    try {
        const prediction = await sendRequest("/predict", data);
        const calories = Number(prediction.predicted_calories);

        if (!Number.isFinite(calories) || calories < 0) {
            throw new Error("The prediction returned an invalid value.");
        }

        if (calorieNumber) {
            calorieNumber.textContent = calories.toFixed(1);
        }

        if (overviewCalories) {
            overviewCalories.textContent = Math.round(calories);
        }

        if (calorieDonut) {
            const visualPercentage = Math.min(calories / 1000, 1) * 100;

            calorieDonut.style.setProperty(
                "--donut-value",
                `${visualPercentage * 3.6}deg`
            );
        }

        if (calorieResultTitle) {
            calorieResultTitle.textContent = "Prediction complete!";
        }

        showMessage(
            calorieResult,
            `Estimated calories burned: ${calories.toFixed(2)} kcal`,
            "success"
        );

    } catch (error) {
        if (calorieResultTitle) {
            calorieResultTitle.textContent = "Prediction unavailable";
        }

        showMessage(calorieResult, error.message, "error");

    } finally {
        setButtonLoading(
            fitnessForm,
            false,
            "Predicting...",
            "Predict calories"
        );
    }
});


// =========================================================
// 2. NUTRITION RECOMMENDATIONS
// =========================================================

const nutritionForm = document.getElementById("nutritionForm");
const nutritionResult = document.getElementById("nutritionResult");

const dailyCalories = document.getElementById("dailyCalories");
const proteinValue = document.getElementById("proteinValue");
const carbsValue = document.getElementById("carbsValue");
const fatsValue = document.getElementById("fatsValue");

const proteinBar = document.getElementById("proteinBar");
const carbsBar = document.getElementById("carbsBar");
const fatsBar = document.getElementById("fatsBar");

const proteinPercent = document.getElementById("proteinPercent");
const carbsPercent = document.getElementById("carbsPercent");
const fatsPercent = document.getElementById("fatsPercent");

const nutritionWater = document.getElementById("nutritionWater");
const overviewTarget = document.getElementById("overviewTarget");

function updateMacro(element, bar, percentageElement, value) {
    const numericValue = Number(value);

    if (!Number.isFinite(numericValue) || numericValue < 0) {
        throw new Error("The nutrition service returned invalid macro values.");
    }

    if (element) {
        element.textContent = `${numericValue.toFixed(0)} g`;
    }

    if (bar) {
        bar.style.width = numericValue > 0 ? "100%" : "0%";
    }

    if (percentageElement) {
        percentageElement.textContent = numericValue > 0
            ? "100% of target"
            : "0% of target";
    }
}

nutritionForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!nutritionForm.reportValidity()) return;

    setButtonLoading(
        nutritionForm,
        true,
        "Calculating...",
        "Calculate nutrition"
    );

    showMessage(nutritionResult, "Calculating your nutrition estimates...");

    const data = {
        age: Number(document.getElementById("nutritionAge")?.value),
        gender: document.getElementById("nutritionGender")?.value,
        height: Number(document.getElementById("nutritionHeight")?.value),
        weight: Number(document.getElementById("nutritionWeight")?.value),
        activity_level: document.getElementById("activityLevel")?.value,
        goal: document.getElementById("fitnessGoal")?.value
    };

    try {
        const plan = await sendRequest("/nutrition", data);
        const calories = Number(plan.daily_calories);

        if (!Number.isFinite(calories) || calories <= 0) {
            throw new Error("The nutrition service returned an invalid calorie target.");
        }

        if (dailyCalories) {
            dailyCalories.innerHTML =
                `${calories.toFixed(0)} <small>kcal</small>`;
        }

        if (overviewTarget) {
            overviewTarget.textContent = Math.round(calories);
        }

        updateMacro(proteinValue, proteinBar, proteinPercent, plan.protein_g);
        updateMacro(carbsValue, carbsBar, carbsPercent, plan.carbs_g);
        updateMacro(fatsValue, fatsBar, fatsPercent, plan.fats_g);

        if (nutritionWater) {
            nutritionWater.textContent =
                `${Number(plan.water_ml).toLocaleString()} ml`;
        }

        showMessage(
            nutritionResult,
            "Your estimated daily nutrition targets are ready.",
            "success"
        );

    } catch (error) {
        showMessage(nutritionResult, error.message, "error");

    } finally {
        setButtonLoading(
            nutritionForm,
            false,
            "Calculating...",
            "Calculate nutrition"
        );
    }
});


// =========================================================
// 3. WORKOUT PLAN GENERATOR
// =========================================================

const workoutForm = document.getElementById("workoutForm");
const workoutResult = document.getElementById("workoutResult");

workoutForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!workoutForm.reportValidity()) return;

    setButtonLoading(
        workoutForm,
        true,
        "Generating...",
        "Generate workout plan"
    );

    if (workoutResult) {
        workoutResult.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i data-lucide="loader-circle"></i>
                </div>
                <h3>Building your plan...</h3>
                <p>Please wait while your workout suggestions are generated.</p>
            </div>
        `;
    }

    refreshIcons();

    const data = {
        goal: document.getElementById("workoutGoal")?.value,
        level: document.getElementById("trainingLevel")?.value,
        days_per_week: Number(
            document.getElementById("trainingDays")?.value
        )
    };

    try {
        const plan = await sendRequest("/workout", data);

        if (!Array.isArray(plan.workout_plan)) {
            throw new Error("The workout service returned an invalid plan.");
        }

        const list = document.createElement("div");
        list.className = "workout-day-list";

        plan.workout_plan.forEach(day => {
            const item = document.createElement("div");
            item.className = "workout-day";

            const icon = document.createElement("div");
            icon.className = "workout-day-icon";

            const iconElement = document.createElement("i");
            iconElement.setAttribute("data-lucide", "dumbbell");
            icon.appendChild(iconElement);

            const text = document.createElement("p");
            text.textContent = String(day);

            item.appendChild(icon);
            item.appendChild(text);
            list.appendChild(item);
        });

        workoutResult?.replaceChildren(list);
        refreshIcons();

    } catch (error) {
        if (workoutResult) {
            workoutResult.replaceChildren();

            const message = document.createElement("p");
            message.className = "inline-message message-error";
            message.textContent = error.message;

            workoutResult.appendChild(message);
        }

    } finally {
        setButtonLoading(
            workoutForm,
            false,
            "Generating...",
            "Generate workout plan"
        );
    }
});


// =========================================================
// 4. PROGRESS TRACKING AND CHART
// =========================================================

const progressForm = document.getElementById("progressForm");
const progressWeight = document.getElementById("progressWeight");
const progressResult = document.getElementById("progressResult");
const progressHistory = document.getElementById("progressHistory");

const startingWeight = document.getElementById("startingWeight");
const latestWeight = document.getElementById("latestWeight");
const weightChange = document.getElementById("weightChange");
const overviewWeight = document.getElementById("overviewWeight");


// Create or update Chart.js graph
function updateWeightChart(records) {
    const canvas = document.getElementById("weightChart");

    if (!canvas || typeof Chart === "undefined") return;

    const labels = records.map(record => record.date);
    const weights = records.map(record => Number(record.weight));

    if (weightChart) {
        weightChart.destroy();
    }

    const context = canvas.getContext("2d");

    const gradient = context.createLinearGradient(0, 0, 0, 310);
    gradient.addColorStop(0, "rgba(184, 240, 58, 0.30)");
    gradient.addColorStop(1, "rgba(184, 240, 58, 0.01)");

    weightChart = new Chart(canvas, {
        type: "line",

        data: {
            labels,

            datasets: [{
                label: "Weight (kg)",
                data: weights,
                borderColor: "#8B4DE0",
                backgroundColor: gradient,
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: "#B8F03A",
                pointBorderColor: "#8B4DE0",
                pointBorderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    backgroundColor: "#0D0D0D",
                    titleColor: "#B8F03A",
                    bodyColor: "#FFFFFF",
                    padding: 12,
                    cornerRadius: 10,
                    displayColors: false,

                    callbacks: {
                        label: context => `${context.parsed.y} kg`
                    }
                }
            },

            scales: {
                y: {
                    border: {
                        display: false
                    },

                    grid: {
                        color: "#F0F0F0"
                    },

                    ticks: {
                        color: "#999",
                        font: {
                            family: "Inter",
                            size: 10
                        }
                    },

                    title: {
                        display: true,
                        text: "Weight (kg)",
                        color: "#888",
                        font: {
                            family: "Inter",
                            size: 10,
                            weight: "600"
                        }
                    }
                },

                x: {
                    border: {
                        display: false
                    },

                    grid: {
                        display: false
                    },

                    ticks: {
                        color: "#999",
                        font: {
                            family: "Inter",
                            size: 9
                        }
                    }
                }
            }
        }
    });
}


// Load progress from Flask
async function loadProgress() {
    if (progressHistory) {
        progressHistory.innerHTML =
            '<p class="history-empty">Loading your progress...</p>';
    }

    try {
        const response = await fetch(`${API_URL}/progress`);

        let data;

        try {
            data = await response.json();
        } catch (error) {
            throw new Error("The progress service returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(data.error || "Could not load progress.");
        }

        if (!Array.isArray(data.records) || data.records.length === 0) {
            if (progressHistory) {
                progressHistory.innerHTML =
                    '<p class="history-empty">No weight records yet. Add your first record!</p>';
            }

            if (startingWeight) startingWeight.textContent = "--";
            if (latestWeight) latestWeight.textContent = "--";
            if (weightChange) weightChange.textContent = "--";
            if (overviewWeight) overviewWeight.textContent = "--";

            if (weightChart) {
                weightChart.destroy();
                weightChart = null;
            }

            return;
        }

        const firstRecord = data.records[0];
        const lastRecord = data.records[data.records.length - 1];

        if (startingWeight) {
            startingWeight.textContent = `${firstRecord.weight} kg`;
        }

        if (latestWeight) {
            latestWeight.textContent = `${lastRecord.weight} kg`;
        }

        if (overviewWeight) {
            overviewWeight.textContent = `${lastRecord.weight} kg`;
        }

        const totalChange = Number(data.total_change);

        if (weightChange) {
            weightChange.textContent =
                `${totalChange > 0 ? "+" : ""}${totalChange.toFixed(2)} kg`;

            weightChange.style.color =
                totalChange < 0 ? "#299B70" :
                totalChange > 0 ? "#D68B39" : "#202020";
        }

        if (progressHistory) {
            progressHistory.replaceChildren();

            const list = document.createElement("ul");
            list.className = "history-list";

            [...data.records].reverse().forEach(record => {
                const item = document.createElement("li");

                const date = document.createElement("span");
                date.textContent = record.date;

                const weight = document.createElement("span");
                weight.textContent = `${record.weight} kg`;

                item.appendChild(date);
                item.appendChild(weight);
                list.appendChild(item);
            });

            progressHistory.appendChild(list);
        }

        updateWeightChart(data.records);

    } catch (error) {
        if (progressHistory) {
            progressHistory.replaceChildren();

            const message = document.createElement("p");
            message.className = "history-empty message-error";
            message.textContent = error.message;

            progressHistory.appendChild(message);
        }
    }
}


// Save a new weight record
progressForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!progressForm.reportValidity()) return;

    setButtonLoading(
        progressForm,
        true,
        "Saving...",
        "Save weight record"
    );

    showMessage(progressResult, "Saving your weight...");

    const data = {
        weight: Number(progressWeight?.value)
    };

    try {
        const result = await sendRequest("/progress", data);

        showMessage(
            progressResult,
            result.message || "Weight saved successfully.",
            "success"
        );

        progressForm.reset();

        await loadProgress();

    } catch (error) {
        showMessage(progressResult, error.message, "error");

    } finally {
        setButtonLoading(
            progressForm,
            false,
            "Saving...",
            "Save weight record"
        );
    }
});


// =========================================================
// INITIALIZATION
// =========================================================

loadProgress();
refreshIcons();
