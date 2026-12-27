
require("dotenv").config();
console.log("MONGO_URI starts with:", process.env.MONGO_URI?.slice(0, 15));
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const calculateCosts = require("./costCalculator");
const getRecommendations = require("./recommendation");
const Scenario = require("./models/Scenario");

const app = express();

app.use(cors());
app.use(express.json());

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CloudWise API is running"
  });
});

// Home
app.get("/", (req, res) => {
  res.send("Welcome to CloudWise API");
});

// Cloud Cost Estimation
app.post("/api/estimate", (req, res) => {
  try {
    const {
      workload,
      users,
      peakRps,
      storageGB,
      dataOutGB,
      trafficCurve,
      trafficTemplate,
      osControl,
      campusData
    } = req.body;

    const values = [users, peakRps, storageGB, dataOutGB];

    if (
      !workload ||
      !["web", "mobile", "api", "ecommerce"].includes(workload) ||
      values.some(
        value =>
          value === undefined ||
          value === null ||
          !Number.isFinite(Number(value))
      ) ||
      Number(users) <= 0 ||
      Number(peakRps) <= 0 ||
      Number(storageGB) < 0 ||
      Number(dataOutGB) < 0 ||
      !Array.isArray(trafficCurve) ||
      trafficCurve.length !== 24 ||
      trafficCurve.some(
        value => !Number.isFinite(Number(value)) || Number(value) < 0
      ) ||
      !["college", "food"].includes(trafficTemplate) ||
      typeof osControl !== "boolean" ||
      typeof campusData !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        error: "Please enter valid workload details."
      });
    }

    const costResult = calculateCosts({
      users: Number(users),
      peakRps: Number(peakRps),
      storageGB: Number(storageGB),
      dataOutGB: Number(dataOutGB),
      trafficCurve: trafficCurve.map(Number)
    });

    const recommendations = getRecommendations({
      peakRps: Number(peakRps),
      osControl,
      campusData
    });

    res.status(200).json({
      success: true,
      workload,
      users: Number(users),
      trafficCurve: trafficCurve.map(Number),
      trafficTemplate,
      ...costResult,
      ...recommendations
    });

  } catch (error) {
    console.error("Estimation Error:", error);

    res.status(500).json({
      success: false,
      error: "Unable to calculate cloud costs."
    });
  }
});

// Save Scenario
app.post("/api/scenarios", async (req, res) => {
  try {
    const {
      title,
      workload,
      users,
      peakRps,
      storageGB,
      dataOutGB,
      trafficCurve,
      trafficTemplate,
      osControl,
      campusData,
      result
    } = req.body;

    if (
      !workload ||
      !["web", "mobile", "api", "ecommerce"].includes(workload) ||
      !result ||
      !Array.isArray(trafficCurve) ||
      trafficCurve.length !== 24
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid scenario details."
      });
    }

    const scenario = await Scenario.create({
      title: title || "My Cloud Scenario",
      workload,
      users: Number(users),
      peakRps: Number(peakRps),
      storageGB: Number(storageGB),
      dataOutGB: Number(dataOutGB),
      trafficCurve: trafficCurve.map(Number),
      trafficTemplate,
      osControl: Boolean(osControl),
      campusData: Boolean(campusData),
      result
    });

    res.status(201).json({
      success: true,
      message: "Scenario saved successfully!",
      scenarioId: scenario._id,
      shareUrl: `/scenario/${scenario._id}`
    });

  } catch (error) {
    console.error("Save Scenario Error:", error);

    res.status(500).json({
      success: false,
      error: "Unable to save scenario."
    });
  }
});

// Get Saved Scenario
app.get("/api/scenarios/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid scenario ID."
      });
    }

    const scenario = await Scenario.findById(req.params.id);

    if (!scenario) {
      return res.status(404).json({
        success: false,
        error: "Scenario not found."
      });
    }

    res.status(200).json({
      success: true,
      scenario
    });

  } catch (error) {
    console.error("Fetch Scenario Error:", error);

    res.status(500).json({
      success: false,
      error: "Unable to fetch scenario."
    });
  }
});

// Connect MongoDB and Start Server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`CloudWise backend running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error("MongoDB Connection Failed:", error.message);
  });
