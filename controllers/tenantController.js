const Tenant = require("../models/Tenant");
const Deployment = require("../models/Deployment");
const { encrypt } = require("../utils/encryptAndDecrypt");
const { isEmpty } = require("lodash");
const { randomUUID } = require("crypto");

const getTenants = async (req, res, next) => {
  try {
    const tenants = await Tenant.find();
    res.status(200).json({ data: tenants });
  } catch (error) {
    next(error);
  }
};

const deleteTenant = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const tenant = await Tenant.findOne({ tenantId });
    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }
    const deployment = await Deployment.findOne({ tenantId: tenantId });

    if (
      deployment &&
      (deployment.status === "in-progress" || deployment.status === "success")
    ) {
      return res
        .status(409)
        .json({ error: "Cannot delete tenant with active deployment" });
    }

    await Tenant.findOneAndDelete({ tenantId });
    await Deployment.findOneAndDelete({ tenantId });

    res.status(204).json({ message: "Tenant deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const createTenant = async (req, res) => {
  const { tenantName, email, password } = req.body;
  if (!tenantName) {
    return res.status(400).json({ error: "tenantName is required" });
  }
  try {
    const tenantId = randomUUID(); // Unique ID for tenant

    const existingtenant = await Tenant.findOne({ email });
    if (!isEmpty(existingtenant)) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const tenantInstance = new Tenant({
      tenantId: tenantId,
      email,
      name: tenantName,
      password: encrypt(password),
    });

    const tenantDetails = await tenantInstance.save();
    const DeploymentIns = new Deployment({
      tenantId: tenantId,
      email,
      name: tenantName,
    });

    await DeploymentIns.save();

    res.status(201).json({
      message: `Tenant "${tenantName}" provisioned.`,
      data: tenantDetails,
    });
  } catch (err) {
    console.error("Provisioning error:", err);
    res.status(500).json({ error: "Failed to provision tenant" });
  }
};

module.exports = { getTenants, createTenant, deleteTenant };
