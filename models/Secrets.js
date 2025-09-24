const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema({
  CLIENT_ID: { type: String, required: true, unique: true },
  CLIENT_SECRET: { type: String, required: true },
  EMAIL_USER: { type: String, required: true },
  EMAIL_PASS: { type: String, required: true },
});

module.exports = mongoose.model("Secrests", deploymentSchema);