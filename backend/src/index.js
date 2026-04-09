const cors = require("cors");
const express = require("express");
const tasksRouter = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Server is running.",
  });
});

app.use("/tasks", tasksRouter);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found.",
  });
});

app.listen(PORT, () => {
  console.log(`Task API listening on http://localhost:${PORT}`);
});
