
const mongoose = require("mongoose");

const scenarioSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "My Cloud Scenario"
    },
    workload: {
      type: String,
      required: true
    },
    users: Number,
    peakRps: Number,
    storageGB: Number,
    dataOutGB: Number,
    trafficCurve: [Number],
    trafficTemplate: String,
    osControl: Boolean,
    campusData: Boolean,
    result: {
      type: mongoose.Schema.Types.Mixed
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Scenario", scenarioSchema);
