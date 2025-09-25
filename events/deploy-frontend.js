const { isEmpty } = require("lodash");
const eventBus = require("../config/eventBud");
const {
  createAndCheckDeployment,
  setEnvForProject,
} = require("../services/deploy-frontend.vercel");
const Deployment = require("../models/Deployment");
eventBus.on("re-deploy-frontend", async (tenantId) => {
  try {
    const deploymentDetails = await Deployment.findOne({ tenantId });
    if (isEmpty(deploymentDetails)) {
      throw new Error("No deployment found for tenant");
    }

    await setEnvForProject({
      projectId: deploymentDetails.frontend.projectId,
      UserServiceUrl: deploymentDetails.backend.env.auth.USER_SERVICE_URL,
      authServiceUrl: deploymentDetails.backend.env.user.AUTH_SERVICE_URL,
    });
    await createAndCheckDeployment(
      tenantId,
      deploymentDetails.frontend.deployment.id
    );

    deploymentDetails.frontend.isEnvUpdated = true;
    await deploymentDetails.save();
    console.log("Frontend re-deployed successfully");
  } catch (error) {
    throw error;
  }
});
