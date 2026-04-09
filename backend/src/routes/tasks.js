const express = require("express");
const { tasks, saveTasks } = require("../data/tasksStore");

const router = express.Router();

router.get("/", (req, res) => {
  const { status } = req.query;

  if (status && !["all", "completed", "incomplete"].includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Status must be one of: all, completed, incomplete.",
    });
  }

  let filteredTasks = tasks;

  if (status === "completed") {
    filteredTasks = tasks.filter((task) => task.completed);
  }

  if (status === "incomplete") {
    filteredTasks = tasks.filter((task) => !task.completed);
  }

  res.json({
    success: true,
    data: filteredTasks,
  });
});

router.post("/", (req, res) => {
  const { title } = req.body;

  if (typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: "Title is required and must be a non-empty string.",
    });
  }

  const newTask = {
    id: crypto.randomUUID(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  saveTasks();

  return res.status(201).json({
    success: true,
    data: newTask,
  });
});

router.patch("/:id", (req, res) => {
  const { id } = req.params;
  const { completed, title } = req.body;

  if (completed === undefined && title === undefined) {
    return res.status(400).json({
      success: false,
      error: "Provide at least one field to update: completed or title.",
    });
  }

  if (completed !== undefined && typeof completed !== "boolean") {
    return res.status(400).json({
      success: false,
      error: "Completed must be a boolean value.",
    });
  }

  if (
    title !== undefined &&
    (typeof title !== "string" || title.trim().length === 0)
  ) {
    return res.status(400).json({
      success: false,
      error: "Title must be a non-empty string.",
    });
  }

  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: "Task not found.",
    });
  }

  if (completed !== undefined) {
    task.completed = completed;
  }

  if (title !== undefined) {
    task.title = title.trim();
  }

  saveTasks();

  return res.json({
    success: true,
    data: task,
  });
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: "Task not found.",
    });
  }

  const [removedTask] = tasks.splice(index, 1);
  saveTasks();

  return res.json({
    success: true,
    data: removedTask,
  });
});

module.exports = router;
