const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");
const progressPercent = document.getElementById("progressPercent");
const themeToggle = document.getElementById("themeToggle");
const waterCount = document.getElementById("waterCount");
const waterProgress = document.getElementById("waterProgress");
const increaseWater = document.getElementById("increaseWater");
const decreaseWater = document.getElementById("decreaseWater");
const categorySelect = document.getElementById("categorySelect");
const streakCount = document.getElementById("streakCount");
const resetBtn = document.getElementById("resetBtn");
const progressRing = document.getElementById("progressRing");
const moodButtons = document.querySelectorAll(".mood-btn");

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    console.warn(`Could not read "${key}" from local storage.`, error);
    return fallback;
  }
}

function readNumber(key, fallback = 0) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) ? value : fallback;
}

const savedHabits = readJSON("habits", []);
let habits = Array.isArray(savedHabits)
  ? savedHabits.filter(
      (habit) =>
        habit &&
        typeof habit.id !== "undefined" &&
        typeof habit.text === "string" &&
        typeof habit.category === "string"
    )
  : [];
let water = Math.max(0, readNumber("water"));
let streak = Math.max(0, readNumber("streak"));

if (localStorage.getItem("theme") === "true") {
  document.body.classList.add("dark");
}

function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

function updateProgress() {
  const completed = habits.filter((habit) => habit.completed).length;
  const total = habits.length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressPercent.textContent = percentage + "%";
  progressRing.style.setProperty("--progress", percentage * 3.6 + "deg");
}

function updateWater() {
  waterCount.textContent = water;

  const percentage = Math.min((water / 8) * 100, 100);

  waterProgress.style.width = percentage + "%";

  localStorage.setItem("water", water);
}

function renderHabits() {
  habitList.innerHTML = "";

  if (habits.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = "Add your first magical habit ✨";
    habitList.appendChild(emptyState);
  }

  habits.forEach((habit) => {
    const li = document.createElement("li");

    li.classList.add("habit-item");
    li.innerHTML = `
      <div class="habit-content">
        <input type="checkbox" class="habit-checkbox">
        <div>
          <span class="habit-category"></span>
          <p class="habit-text"></p>
        </div>
      </div>
      <button class="delete-btn" type="button" aria-label="Delete habit">🗑️</button>
    `;

    const checkbox = li.querySelector(".habit-checkbox");
    const category = li.querySelector(".habit-category");
    const habitText = li.querySelector(".habit-text");

    checkbox.checked = Boolean(habit.completed);
    category.textContent = habit.category;
    habitText.textContent = habit.text;
    habitText.classList.toggle("completed", Boolean(habit.completed));

    checkbox.addEventListener("change", () => {
      habit.completed = checkbox.checked;
      saveHabits();
      updateProgress();
      renderHabits();
    });

    const deleteBtn = li.querySelector(".delete-btn");

    deleteBtn.addEventListener("click", () => {
      habits = habits.filter((h) => h.id !== habit.id);

      saveHabits();

      renderHabits();
    });

    habitList.appendChild(li);
  });

  updateProgress();
}

addHabitBtn.addEventListener("click", () => {
  const text = habitInput.value.trim();

  const category = categorySelect.value;

  if (!text) return;

  habits.push({
    id: Date.now(),
    text: text,
    category: category,
    completed: false,
  });

  saveHabits();

  renderHabits();

  habitInput.value = "";
});

habitInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addHabitBtn.click();
  }
});

increaseWater.addEventListener("click", () => {
  if (water < 8) {
    water++;
  }

  updateWater();
});

decreaseWater.addEventListener("click", () => {
  if (water > 0) {
    water--;
  }

  updateWater();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  localStorage.setItem("theme", document.body.classList.contains("dark"));
});

moodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    moodButtons.forEach((moodButton) => moodButton.classList.remove("selected"));
    button.classList.add("selected");
  });
});

resetBtn.addEventListener("click", () => {
  const completedCount = habits.filter((habit) => habit.completed).length;

  if (habits.length > 0 && completedCount === habits.length) {
    streak++;

    localStorage.setItem("streak", streak);
  }

  habits = [];
  water = 0;

  localStorage.setItem("water", water);

  localStorage.removeItem("habits");

  streakCount.textContent = streak;

  updateWater();

  renderHabits();
});

streakCount.textContent = streak;

updateWater();
renderHabits();
