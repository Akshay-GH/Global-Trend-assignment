const fs = require("fs");
const path = require("path");

const storePath = path.join(__dirname, "tasks.json");

function loadTasks() {
  try {
    if (!fs.existsSync(storePath)) {
      return [];
    }

    const raw = fs.readFileSync(storePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const tasks = loadTasks();

function saveTasks() {
  fs.writeFileSync(storePath, JSON.stringify(tasks, null, 2), "utf-8");
}

module.exports = {
  tasks,
  saveTasks,
};
