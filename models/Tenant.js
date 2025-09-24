const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
  {
    tenantId: { type: String, unique: true },
    email: {type: String, unique: true },
    name: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    
    awsEnvId: { type: String },
    authDBUrl: { type: String },
    userDBUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Tenant", tenantSchema);
