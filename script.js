
const $ = id => document.getElementById(id);

const today = new Date();

function dateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

const key = dateKey();

const defaultHabits = [
    ["Morning routine", "Wake up ☀️"],
    ["Morning routine", "Make my bed 🛏️"],
    ["Morning routine", "Brush and skincare 🪥"],
    ["Morning routine", "Morning exercise 🧘"],
    ["Morning routine", "Morning run 🏃", true],
    ["Health and wellness", "Drink water 💧"],
    ["Health and wellness", "Have breakfast 🍓"],
    ["Health and wellness", "Eat balanced meals 🥗"],
    ["Health and wellness", "Go for a walk 🚶"],
    ["Health and wellness", "Afternoon workout 🏋️", true],
    ["Education", "BCA study 📚"],
    ["Education", "English practice 📝"],
    ["Education", "Backlog preparation 📖"],
    ["Education", "Korean practice 🇰🇷"],
    ["Education", "Weekly test 🧪", true],
    ["Creative studio", "Drawing fundamentals ✏️"],
    ["Creative studio", "Fashion illustration 👗"],
    ["Creative studio", "Jewellery sketching 💍"],
    ["Creative studio", "Video editing 🎬"],
    ["Personal development", "Read a book 📕"],
    ["Personal development", "Practise communication 💬"],
    ["Personal development", "Journal 📔"],
    ["Personal development", "Learn something new 🌱"],
    ["Night routine", "Evening skincare 🌙"],
    ["Night routine", "Sleep on time 💤"]
].map(([category, name, optional = false], index) => ({
    id: `default-${index}`,
    category,
    name,
    optional
}));

function loadData() {
    try {
        const stored = JSON.parse(
            localStorage.getItem("myDailyQuest")
        );

        if (stored && Array.isArray(stored.habits)) return stored;
    } catch (error) {
        console.warn("Could not read saved app data.");
    }

    return {
        habits: defaultHabits,
        days: {},
        health: {
            periods: [],
            medicines: {},
            hair: [],
            meals: {},
            tests: []
        }
    };
}

let data = loadData();

data.days ||= {};
data.health ||= {
    periods: [],
    medicines: {},
    hair: [],
    meals: {},
    tests: []
};

let day = data.days[key] || {
    done: {},
    water: 0,
    waterGoal: 2000
};

data.days[key] = day;

$("todayDate").textContent = today.toLocaleDateString(
    "en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }
);

function save() {
    try {
        localStorage.setItem("myDailyQuest", JSON.stringify(data));
    } catch (error) {
        alert("Your browser could not save this data. Export a backup and check your available storage.");
    }
}

function makeElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

// DAILY QUESTS

function renderHabits() {
    const container = $("habitSections");
    container.innerHTML = "";

    const groups = {};

    data.habits.forEach(habit => {
        if (!groups[habit.category]) groups[habit.category] = [];
        groups[habit.category].push(habit);
    });

    Object.entries(groups).forEach(([category, items]) => {
        const section = makeElement("section", "category");
        section.appendChild(makeElement("h3", "", category));

        items.forEach(habit => {
            const item = makeElement("div", "habit-item");

            if (day.done[habit.id]) item.classList.add("completed");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = !!day.done[habit.id];
            checkbox.setAttribute("aria-label", `Complete ${habit.name}`);

            checkbox.addEventListener("change", () => {
                day.done[habit.id] = checkbox.checked;
                update();
            });

            const name = makeElement("span", "habit-name", habit.name);

            const optional = makeElement(
                "button",
                "optional-tag",
                habit.optional ? "Optional" : "Required"
            );

            optional.type = "button";
            optional.title = "Click to change task type";

            optional.addEventListener("click", () => {
                habit.optional = !habit.optional;
                update();
            });

            const remove = makeElement("button", "delete-button", "✕");
            remove.type = "button";
            remove.title = "Delete habit";

            remove.addEventListener("click", () => {
                if (confirm(`Remove "${habit.name}" from your quests?`)) {
                    data.habits = data.habits.filter(h => h.id !== habit.id);
                    delete day.done[habit.id];
                    update();
                }
            });

            item.append(checkbox, name, optional, remove);
            section.appendChild(item);
        });

        container.appendChild(section);
    });
}

$("habitForm").addEventListener("submit", event => {
    event.preventDefault();

    const input = $("habitInput");
    const name = input.value.trim();

    if (!name) return;

    data.habits.push({
        id: "custom-" + Date.now(),
        category: "My personal quests",
        name,
        optional: false
    });

    input.value = "";
    update();
});

// DAILY PROGRESS AND REWARDS

function getProgress() {
    const required = data.habits.filter(h => !h.optional);
    const completed = required.filter(h => day.done[h.id]).length;

    return {
        completed,
        total: required.length,
        percent: required.length
            ? Math.round(completed / required.length * 100)
            : 0
    };
}

function getTotalPoints() {
    return Object.values(data.days).reduce((sum, record) => {
        const done = record.done || {};

        const requiredCount = data.habits.filter(
            h => !h.optional && done[h.id]
        ).length;

        const optionalCount = data.habits.filter(
            h => h.optional && done[h.id]
        ).length;

        return sum + requiredCount * 10 + optionalCount * 5;
    }, 0);
}

function renderProgress() {
    const progress = getProgress();

    $("progressPercent").textContent = progress.percent + "%";
    $("progressBar").style.width = progress.percent + "%";
    $("questCount").textContent =
        `${progress.completed} of ${progress.total} required quests completed`;
    $("questCountPill").textContent =
        `${progress.completed} / ${progress.total}`;

    const points = getTotalPoints();
    $("totalPoints").textContent = points;

    let level = "🌱 Little beginner";
    if (points >= 100) level = "🌷 Growing explorer";
    if (points >= 250) level = "💜 Quest champion";
    if (points >= 500) level = "👑 Dream achiever";

    $("levelName").textContent = level;

    const badges = [];

    if (points >= 50) badges.push("⭐ First 50 points");
    if (points >= 100) badges.push("🌸 Growing explorer");
    if (points >= 250) badges.push("🏆 Quest champion");
    if (points >= 500) badges.push("👑 Dream achiever");

    const badgeList = $("badgeList");
    badgeList.innerHTML = "";

    badges.forEach(badge => {
        badgeList.appendChild(
            makeElement("span", "reward-badge", badge)
        );
    });

    $("rewardMessage").textContent = badges.length
        ? "Every little step counts. Keep growing! 💗"
        : "Your first achievement is waiting for you! ✨";
}

// WATER TRACKER

function renderWater() {
    $("waterAmount").textContent = day.water;
    $("waterGoal").value = day.waterGoal;

    const percent = Math.min(
        day.water / day.waterGoal * 100, 100
    );

    $("waterBar").style.width = percent + "%";
}

$("waterGoal").addEventListener("change", () => {
    const value = Number($("waterGoal").value);

    if (Number.isFinite(value) && value >= 250 && value <= 5000) {
        day.waterGoal = value;
        update();
    } else {
        alert("Choose a reminder goal between 250 and 5000 ml.");
        renderWater();
    }
});

$("addWater").addEventListener("click", () => {
    day.water += 250;
    update();
});

$("removeWater").addEventListener("click", () => {
    day.water = Math.max(0, day.water - 250);
    update();
});

// WEEKLY JOURNEY

function renderWeek() {
    const container = $("weekView");
    container.innerHTML = "";

    const monday = new Date(today);
    monday.setHours(12, 0, 0, 0);
    monday.setDate(today.getDate() - (today.getDay() + 6) % 7);

    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    let completedDays = 0;

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const record = data.days[dateKey(date)];
        const dayBox = makeElement("div", "day");

        if (dateKey(date) === key) dayBox.classList.add("today");

        const completed = record
            ? data.habits.filter(h => !h.optional && record.done?.[h.id]).length
            : 0;

        const required = data.habits.filter(h => !h.optional).length;
        const done = required > 0 && completed === required;

        if (done) completedDays++;

        dayBox.appendChild(makeElement("div", "", names[i]));
        dayBox.appendChild(makeElement(
            "span",
            "",
            done ? "🌸" : record && completed > 0 ? "✨" : "☁️"
        ));

        container.appendChild(dayBox);
    }

    $("weekSummary").textContent =
        `${completedDays} fully completed days this week. Every other day is another chance.`;
}

// HEALTH JOURNAL

function renderHealth() {
    const period = data.health.periods.at(-1);

    $("periodDate").value = period?.date || "";
    $("periodNotes").value = period?.notes || "";

    const medicine = data.health.medicines[key];

    $("medicineName").value = medicine?.name || "";
    $("medicineTaken").checked = !!medicine?.taken;
    $("medicineStatus").textContent = medicine
        ? "Today's reminder log is saved."
        : "No medicine log recorded today.";

    const hair = data.health.hair.at(-1);

    $("hairDate").value = hair?.nextDate || "";
    $("hairDone").checked = data.health.hair.some(
        entry => entry.date === key && entry.done
    );

    $("hairStatus").textContent = hair
        ? `Latest planned wash day: ${hair.nextDate || "Not set"}`
        : "No hair wash record yet.";

    renderMeals();
}

$("savePeriod").addEventListener("click", () => {
    const date = $("periodDate").value;
    const notes = $("periodNotes").value.trim();

    if (!date && !notes) {
        alert("Enter a date or a note first.");
        return;
    }

    data.health.periods.push({
        date,
        notes,
        savedAt: new Date().toISOString()
    });

    save();
    alert("Your period notes have been saved on this device. 💗");
});

$("saveMedicine").addEventListener("click", () => {
    const name = $("medicineName").value.trim();

    if (!name) {
        alert("Enter a reminder name first.");
        return;
    }

    data.health.medicines[key] = {
        name,
        taken: $("medicineTaken").checked
    };

    save();
    renderHealth();
    alert("Today's medicine reminder log has been saved.");
});

$("saveHair").addEventListener("click", () => {
    const nextDate = $("hairDate").value;
    const done = $("hairDone").checked;

    data.health.hair.push({
        date: key,
        nextDate,
        done
    });

    save();
    renderHealth();
    alert("Hair wash record saved! 🫧");
});

// =====================================
// FOOD JOURNAL 🍓
// =====================================

function getNutritionToday() {
    data.health.meals ||= {};

    const today = dateKey();

    if (!Array.isArray(data.health.meals[today])) {
        data.health.meals[today] = [];
    }

    return data.health.meals[today];
}

// Protect food names from HTML characters
function escapeMealText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Calculate today's nutrition totals
function renderNutrition() {
    const meals = getNutritionToday();

    const totals = meals.reduce((sum, meal) => {
        sum.calories += Number(meal.calories) || 0;
        sum.protein += Number(meal.protein) || 0;
        sum.carbs += Number(meal.carbs) || 0;
        sum.fiber += Number(meal.fiber) || 0;

        return sum;
    }, {
        calories: 0,
        protein: 0,
        carbs: 0,
        fiber: 0
    });

    $("totalCalories").textContent = `${totals.calories} kcal`;
    $("totalProtein").textContent = `${totals.protein} g`;
    $("totalCarbs").textContent = `${totals.carbs} g`;
    $("totalFiber").textContent = `${totals.fiber} g`;
}

// Display breakfast, lunch, snacks and dinner
function renderMeals() {
    const history = $("mealHistory");
    const meals = getNutritionToday();

    const mealTypes = [
        { name: "Breakfast", icon: "🌅" },
        { name: "Lunch", icon: "☀️" },
        { name: "Snack", icon: "🍪" },
        { name: "Dinner", icon: "🌙" }
    ];

    history.innerHTML = mealTypes.map(type => {
        const entries = meals.filter(
            meal => meal.type === type.name
        );

        return `
            <div class="meal-section">
                <h3>${type.icon} ${type.name}</h3>

                ${entries.length
                ? entries.map(meal => `
                            <div class="meal-entry">
                                <strong>${escapeMealText(meal.name)}</strong>
                                <p>Calories: ${Number(meal.calories) || 0} kcal</p>
                                <p>Protein: ${Number(meal.protein) || 0} g</p>
                                <p>Carbs: ${Number(meal.carbs) || 0} g</p>
                                <p>Fibre: ${Number(meal.fiber) || 0} g</p>
                            </div>
                        `).join("")
                : '<p class="meal-empty">Nothing recorded yet 🌷</p>'
            }
            </div>
        `;
    }).join("");

    renderNutrition();
}

// Save food button
$("saveMeal").addEventListener("click", () => {
    const name = $("foodName").value.trim();

    if (!name) {
        alert("Please enter a food name.");
        return;
    }

    const meal = {
        type: $("mealType").value,
        name: name,
        calories: Number($("foodCalories").value) || 0,
        protein: Number($("foodProtein").value) || 0,
        carbs: Number($("foodCarbs").value) || 0,
        fiber: Number($("foodFiber").value) || 0
    };

    getNutritionToday().push(meal);

    save();
    renderMeals();

    $("foodName").value = "";
    $("foodCalories").value = "";
    $("foodProtein").value = "";
    $("foodCarbs").value = "";
    $("foodFiber").value = "";
});

// FOOD JOURNAL - NO CALORIE OR MACRO TARGETS

function renderMeals() {
    const history = document.getElementById("mealHistory");
    const meals = getNutritionToday();

    const mealTypes = [
        { name: "Breakfast", icon: "🌅" },
        { name: "Lunch", icon: "☀️" },
        { name: "Snack", icon: "🍪" },
        { name: "Dinner", icon: "🌙" }
    ];

    history.innerHTML = mealTypes.map(type => {
        const entries = meals.filter(meal => meal.type === type.name);

        return `
      <div class="meal-section">
        <h3>${type.icon} ${type.name}</h3>

        ${entries.length
                ? entries.map(meal => `
                <div class="meal-entry">
                  <strong>${escapeMealText(meal.name)}</strong>
                  <p>Calories: ${meal.calories} kcal</p>
                  <p>Protein: ${meal.protein} g</p>
                  <p>Carbs: ${meal.carbs} g</p>
                  <p>Fibre: ${meal.fiber} g</p>
                </div>
              `).join("")
                : '<p class="meal-empty">Nothing recorded yet.</p>'
            }
      </div>
    `;
    }).join("");

    renderNutrition();
}

// WEEKLY TEST RECORD

$("weeklyTest").addEventListener("click", () => {
    const subject = prompt("Which subject was your test for?");
    if (!subject?.trim()) return;

    const reflection = prompt("What did you learn or want to improve?") || "";

    data.health.tests.push({
        date: key,
        subject: subject.trim(),
        reflection
    });

    save();
    renderTests();
});

function renderTests() {
    const container = $("testHistory");
    container.innerHTML = "";

    data.health.tests.slice(-5).reverse().forEach(test => {
        container.appendChild(makeElement(
            "p",
            "",
            `📝 ${test.subject} — ${test.date}: ${test.reflection}`
        ));
    });
}

// EXPORT AND PRIVACY

$("exportData").addEventListener("click", () => {
    const file = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-daily-quest-backup.json";
    link.click();

    URL.revokeObjectURL(url);
});

$("clearData").addEventListener("click", () => {
    const answer = confirm(
        "This permanently clears all My Daily Quest records saved in this browser. Have you exported a backup?"
    );

    if (!answer) return;

    localStorage.removeItem("myDailyQuest");
    location.reload();
});

// MAIN UPDATE

function update() {
    data.days[key] = day;
    save();

    renderHabits();
    renderProgress();
    renderWater();
    renderWeek();
    renderHealth();
}

renderTests();
update();
// =====================================
// CUTE FOOD CALENDAR
// =====================================

// =================================
// MY LITTLE MONTHLY CALENDAR 🌸
// =================================

let currentCalendarDate = new Date();

function renderCuteCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    document.getElementById("calendarMonth").textContent =
        currentCalendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const calendar = document.getElementById("calendarDays");

    let html = "";

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
        html += `<div class="calendar-day empty"></div>`;
    }

    // Display all days
    for (let day = 1; day <= totalDays; day++) {
        const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

        html += `
      <div class="calendar-day ${isToday ? "today" : ""}">
        ${day}
        ${isToday ? '<span class="calendar-heart">♥</span>' : ""}
      </div>
    `;
    }

    calendar.innerHTML = html;
}

// Previous month
document.getElementById("prevMonth").addEventListener("click", () => {
    currentCalendarDate.setDate(1);
    currentCalendarDate.setMonth(
        currentCalendarDate.getMonth() - 1
    );

    renderCuteCalendar();
});

// Next month
document.getElementById("nextMonth").addEventListener("click", () => {
    currentCalendarDate.setDate(1);
    currentCalendarDate.setMonth(
        currentCalendarDate.getMonth() + 1
    );

    renderCuteCalendar();
});

// Initial display
renderCuteCalendar();

// Register PWA service worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {
                console.log("My Daily Quest is ready for offline use!");
            })
            .catch((error) => {
                console.error("Service worker registration failed:", error);
            });
    });
}
