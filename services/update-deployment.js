const deployment = require("../models/Deployment");
const tenant = require("../models/Tenant");

async function updateDeployment({ data = {}, tenantId }) {
  try {
    await deployment.findOneAndUpdate({ tenantId }, data, { new: true });
    if (data.status) {
      await tenant.findByIdAndUpdate(
        tenantId,
        {
          deploymentStatus: data.status,
        },
        { new: true }
      );
    }
  } catch (error) {
    throw error;
  }
}

module.exports = updateDeployment;
