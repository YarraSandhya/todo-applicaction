// Task Manager Application
class TaskManager {
  constructor() {
    this.tasks = this.loadTasks();
    this.currentFilter = "all";
    this.init();
  }

  init() {
    this.cacheDOMElements();
    this.attachEventListeners();
    this.renderTasks();
    this.updateStats();
  }

  cacheDOMElements() {
    this.taskInput = document.getElementById("taskInput");
    this.prioritySelect = document.getElementById("prioritySelect");
    this.addBtn = document.getElementById("addBtn");
    this.taskList = document.getElementById("taskList");
    this.searchInput = document.getElementById("searchInput");
    this.filterBtns = document.querySelectorAll(".filter-btn");
    this.clearCompleted = document.getElementById("clearCompleted");
    this.clearAll = document.getElementById("clearAll");
    this.totalTasks = document.getElementById("totalTasks");
    this.activeTasks = document.getElementById("activeTasks");
    this.completedTasks = document.getElementById("completedTasks");
  }

  attachEventListeners() {
    this.addBtn.addEventListener("click", () => this.addTask());
    this.taskInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask();
    });

    this.searchInput.addEventListener("input", (e) =>
      this.searchTasks(e.target.value)
    );

    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", (e) =>
        this.filterTasks(e.target.dataset.filter)
      );
    });

    this.clearCompleted.addEventListener("click", () =>
      this.clearCompletedTasks()
    );
    this.clearAll.addEventListener("click", () => this.clearAllTasks());
  }

  addTask() {
    const text = this.taskInput.value.trim();
    const priority = this.prioritySelect.value;

    if (text === "") {
      this.shakeElement(this.taskInput);
      return;
    }

    const task = {
      id: Date.now(),
      text: text,
      completed: false,
      priority: priority,
      createdAt: new Date().toLocaleString(),
    };

    this.tasks.push(task);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();

    this.taskInput.value = "";
    this.taskInput.focus();
  }

  deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
      this.tasks = this.tasks.filter((task) => task.id !== id);
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
    }
  }

  toggleTask(id) {
    const task = this.tasks.find((task) => task.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
    }
  }

  editTask(id) {
    const task = this.tasks.find((task) => task.id === id);
    if (!task) return;

    const newText = prompt("Edit task:", task.text);
    if (newText && newText.trim() !== "") {
      task.text = newText.trim();
      this.saveTasks();
      this.renderTasks();
    }
  }

  filterTasks(filter) {
    this.currentFilter = filter;

    this.filterBtns.forEach((btn) => {
      btn.classList.remove("active");
      if (btn.dataset.filter === filter) {
        btn.classList.add("active");
      }
    });

    this.renderTasks();
  }

  searchTasks(query) {
    this.renderTasks(query.toLowerCase());
  }

  getFilteredTasks(searchQuery = "") {
    let filtered = [...this.tasks];

    // Apply filter
    if (this.currentFilter === "active") {
      filtered = filtered.filter((task) => !task.completed);
    } else if (this.currentFilter === "completed") {
      filtered = filtered.filter((task) => task.completed);
    }

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter((task) =>
        task.text.toLowerCase().includes(searchQuery)
      );
    }

    return filtered;
  }

  renderTasks(searchQuery = "") {
    const filteredTasks = this.getFilteredTasks(searchQuery);

    if (filteredTasks.length === 0) {
      this.taskList.innerHTML = '<div class="empty-state">No tasks found</div>';
      return;
    }

    this.taskList.innerHTML = filteredTasks
      .map(
        (task) => `
            <li class="task-item ${
              task.completed ? "completed" : ""
            } priority-${task.priority}" data-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? "checked" : ""}
                    onchange="taskManager.toggleTask(${task.id})"
                >
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="priority-badge priority-${
                          task.priority
                        }">${task.priority}</span>
                        <span class="task-time">${task.createdAt}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="taskManager.editTask(${
                      task.id
                    })">✏️</button>
                    <button class="delete-btn" onclick="taskManager.deleteTask(${
                      task.id
                    })">🗑️</button>
                </div>
            </li>
        `
      )
      .join("");
  }

  updateStats() {
    const total = this.tasks.length;
    const active = this.tasks.filter((task) => !task.completed).length;
    const completed = this.tasks.filter((task) => task.completed).length;

    this.animateNumber(this.totalTasks, total);
    this.animateNumber(this.activeTasks, active);
    this.animateNumber(this.completedTasks, completed);
  }

  animateNumber(element, target) {
    const current = parseInt(element.textContent) || 0;
    const increment = target > current ? 1 : -1;
    const steps = Math.abs(target - current);

    if (steps === 0) return;

    let count = 0;
    const interval = setInterval(() => {
      count++;
      element.textContent = current + increment * count;

      if (count >= steps) {
        clearInterval(interval);
      }
    }, 50);
  }

  clearCompletedTasks() {
    const completedCount = this.tasks.filter((task) => task.completed).length;

    if (completedCount === 0) {
      alert("No completed tasks to clear!");
      return;
    }

    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
      this.tasks = this.tasks.filter((task) => !task.completed);
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
    }
  }

  clearAllTasks() {
    if (this.tasks.length === 0) {
      alert("No tasks to clear!");
      return;
    }

    if (confirm("Delete all tasks? This cannot be undone!")) {
      this.tasks = [];
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
    }
  }

  saveTasks() {
    const tasksData = JSON.stringify(this.tasks);
    document.cookie = `tasks=${encodeURIComponent(
      tasksData
    )}; path=/; max-age=31536000`;
  }

  loadTasks() {
    const cookies = document.cookie.split(";");
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split("=");
      if (name === "tasks") {
        try {
          return JSON.parse(decodeURIComponent(value));
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  shakeElement(element) {
    element.classList.add("shake");
    element.style.animation = "shake 0.5s";
    setTimeout(() => {
      element.style.animation = "";
    }, 500);
  }
}

// Add shake animation
const style = document.createElement("style");
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Initialize the app
const taskManager = new TaskManager();
