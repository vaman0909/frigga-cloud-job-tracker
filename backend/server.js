require("dotenv").config();

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

app.disable("x-powered-by");
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ success: true });
});

const mountRouter = (path, router) => {
  if (typeof router !== "function") {
    console.warn(`Skipping ${path}: route module does not export a router.`);
    return;
  }

  app.use(path, router);
};

mountRouter("/api/auth", authRoutes);
mountRouter("/api/jobs", jobRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((error, _req, res, _next) => {
  const status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500;

  console.error("Request error:", error.name || "Error");
  res.status(status).json({
    success: false,
    message: status >= 500 ? "Internal server error" : "Request failed",
  });
});

let server;
let shuttingDown = false;

const shutdown = async (signal, exitCode = 0) => {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully.`);

  let shutdownFailed = false;
  if (server) {
    try {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    } catch {
      console.error("HTTP server shutdown failed.");
      shutdownFailed = true;
    }
  }

  try {
    await mongoose.connection.close();
  } catch {
    console.error("MongoDB shutdown failed.");
    shutdownFailed = true;
  }

  process.exitCode = shutdownFailed ? 1 : exitCode;
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

const startServer = async () => {
  try {
    await connectDB();

    if (shuttingDown) {
      await mongoose.connection.close();
      return;
    }

    server = app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}.`);
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error.code || "unknown");
      shutdown("HTTP server error", 1);
    });
  } catch {
    console.error("Server startup failed.");
    process.exitCode = 1;
  }
};

startServer();