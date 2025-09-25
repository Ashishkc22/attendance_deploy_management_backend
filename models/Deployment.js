const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
    },
    name: { type: String },
    email: { type: String },
    status: {
      type: String,
      enum: ["pending", "in-progress", "deployed", "failed",],
      default: "pending",
    },
    errorMessage: { type: String },
    frontend: {
      projectId: { type: String },
      projectName: { type: String },
      isEnvUpdated: { type: Boolean, default: false },
      deployment: {
        id: { type: String },
        status: { type: String },
        url: { type: String },
      },
    },
    backend: {
      backendurl: { type: String },
      isDeployed: { type: Boolean, default: false },
      steps: [
        {
          step: { type: String },
          status: {
            type: String,
            enum: ["pending", "in-progress", "success", "failed"],
            default: "pending",
          },
          error: { type: String },
          details: { type: String },
        },
      ],
      env: {
        common: {
            JWT_TOKEN_PUBLIC_KEY: { type: String },
            FRONTEND_BASE_URL: { type: String },
        },
        auth: {
            AUTH_DB_URL: { type: String },
            USER_SERVICE_URL: { type: String },
        },
        user: {
            USER_DB_URL: { type: String },
            AUTH_SERVICE_URL: { type: String},
        },
      }
    },
    logs: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Deployment", deploymentSchema);
