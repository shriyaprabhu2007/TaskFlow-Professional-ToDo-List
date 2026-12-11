// TaskFlow — task state, rendering and LocalStorage.
let tasks = loadTasks();
let currentFilter = "all";
let editingTaskId = null;

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskPriority = document.getElementById("task-priority");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");
const emptyState = document.getElementById("empty-state");
const editDialog = document.getElementById("edit-dialog");
const editForm = document.getElementById("edit-form");
const editTaskInput = document.getElementById("edit-task-input");
const editPriority = document.getElementById("edit-priority");

document.getElementById("today-label").textContent =
  new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date());

function loadTasks() {
  try {
    const saved = localStorage.getItem("taskflowTasks");
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

function getVisibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  return tasks.filter(function (task) {
    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "done" && task.completed);
    return matchesFilter && task.text.toLowerCase().includes(query);
  });
}

function makeActionButton(label, action, extraClass) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button " + (extraClass || "");
  button.textContent = label;
  button.dataset.action = action;
  button.setAttribute("aria-label", action === "edit" ? "Edit task" : "Delete task");
  return button;
}

function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach(function (task) {
    const row = document.createElement("li");
    row.className = task.completed ? "task-row completed" : "task-row";
    row.dataset.id = task.id;

    const main = document.createElement("div");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark " + task.text + " as completed");

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.text;
    main.append(checkbox, name);

    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;
    priority.textContent = task.priority;

    const status = document.createElement("span");
    status.className = "status";
    status.textContent = task.completed ? "Completed" : "In progress";

    const actions = document.createElement("div");
    actions.className = "row-actions";
    actions.append(makeActionButton("✎", "edit"), makeActionButton("×", "delete", "delete"));

    row.append(main, priority, status, actions);
    taskList.appendChild(row);
  });

  emptyState.classList.toggle("show", visibleTasks.length === 0);

  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  const percentage = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-active").textContent = active;
  document.getElementById("stat-done").textContent = completed;
  document.getElementById("stat-progress").textContent = percentage + "%";
  document.getElementById("progress-fill").style.width = percentage + "%";
  document.getElementById("nav-all").textContent = total;
  document.getElementById("nav-active").textContent = active;
  document.getElementById("nav-done").textContent = completed;
  document.getElementById("task-summary").textContent =
    "Showing " + visibleTasks.length + " of " + total + " tasks";
}

function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll("[data-filter]").forEach(function (button) {
    button.classList.toggle("active", button.dataset.filter === filter);
    if (button.classList.contains("nav-item")) {
      button.classList.toggle("selected", button.dataset.filter === filter);
    }
  });
  renderTasks();
}

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.unshift({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    text: text,
    priority: taskPriority.value,
    completed: false,
    createdAt: new Date().toISOString()
  });

  taskInput.value = "";
  taskPriority.value = "medium";
  saveTasks();
  renderTasks();
  taskInput.focus();
});

taskList.addEventListener("change", function (event) {
  if (!event.target.classList.contains("task-check")) return;
  const row = event.target.closest(".task-row");
  const task = tasks.find(item => String(item.id) === row.dataset.id);
  if (task) task.completed = event.target.checked;
  saveTasks();
  renderTasks();
});

taskList.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const row = button.closest(".task-row");
  const id = row.dataset.id;
  const task = tasks.find(item => String(item.id) === id);
  if (!task) return;

  if (button.dataset.action === "delete") {
    tasks = tasks.filter(item => String(item.id) !== id);
    saveTasks();
    renderTasks();
  } else if (button.dataset.action === "edit") {
    editingTaskId = id;
    editTaskInput.value = task.text;
    editPriority.value = task.priority || "medium";
    editDialog.showModal();
    editTaskInput.focus();
  }
});

editForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const updatedText = editTaskInput.value.trim();
  if (!updatedText) return;
  const task = tasks.find(item => String(item.id) === editingTaskId);
  if (task) {
    task.text = updatedText;
    task.priority = editPriority.value;
    saveTasks();
  }
  editDialog.close();
  renderTasks();
});

function closeEditDialog() {
  editDialog.close();
  editingTaskId = null;
}
document.getElementById("close-dialog").addEventListener("click", closeEditDialog);
document.getElementById("cancel-edit").addEventListener("click", closeEditDialog);

document.querySelectorAll("[data-filter]").forEach(function (button) {
  button.addEventListener("click", function () {
    setFilter(button.dataset.filter);
  });
});

searchInput.addEventListener("input", renderTasks);

document.getElementById("clear-completed").addEventListener("click", function () {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
