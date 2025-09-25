const { Vercel } = require("@vercel/sdk");
const updateDeployment = require("./update-deployment");
const vercel = new Vercel({
  bearerToken: process.env.VERCEL_TOKEN || "QPqAAzd6RbNkXoxFEOx5FMlH",
});

async function setEnvForProject({ projectId, UserServiceUrl, authServiceUrl }) {
  try {
    const envResponse = await vercel.projects.createProjectEnv({
      idOrName: projectId,
      upsert: "true",
      requestBody: [
        {
          key: "NEXT_PUBLIC_USER_MANAGEMENT_API_BASE_URL",
          value: UserServiceUrl,
          type: "encrypted", // Encrypted when saved and viewable in the Vercel dashboard with correct permissions
          target: ["production", "preview"],
        },
        {
          key: "NEXT_PUBLIC_API_BASE_URL",
          value: authServiceUrl,
          type: "encrypted", // Encrypted when saved and viewable in the Vercel dashboard with correct permissions
          target: ["production", "preview"],
        },
      ],
    });

    console.log("Environment variables added:", envResponse);
  } catch (error) {
    console.error(
      error instanceof Error ? `Error: ${error.message}` : String(error)
    );
    throw error;
  }
}

async function setupProjectWithGitHub(tenantId) {
  try {
    // Create a new project with GH integration
    const createResponse = await vercel.projects.createProject({
      requestBody: {
        name: `attendance_system_${tenantId}`,
        framework: "nextjs",
        gitRepository: {
          repo: "attendance_management-front-end-", //The repository should have been created before and the GH account is connected to your Vercel account
          type: "github",
        },
      },
    });
    console.log(JSON.stringify(createResponse));
    // console.log(`Project created: ${createResponse.id}`);
    return createResponse;
  } catch (error) {
    console.error(
      error instanceof Error ? `Error: ${error.message}` : String(error)
    );
    throw error;
  }
}

async function createAndCheckDeployment(tenantId, deploymentId) {
  try {
    // Create a new deployment
    const createResponse = await vercel.deployments.createDeployment({
      requestBody: {
        name: `attendance_system_${tenantId}`, //The project name used in the deployment URL
        target: "production",
        ...(deploymentId && {
          deploymentId,
        }),
        gitSource: {
          type: "github",
          repo: "attendance_management-front-end-",
          ref: "main",
          org: "Ashishkc22", //For a personal account, the org-name is your GH username
        },
      },
      skipAutoDetectionConfirmation: "1",
    });

    console.log(
      `Deployment created: ID ${createResponse.id} and status ${createResponse.status}`
    );
    console.log(createResponse);
    return createResponse;
  } catch (error) {
    console.error(error);
    console.error(
      error instanceof Error ? `Error: ${error.message}` : String(error)
    );
  }
}

async function deployFrontendApp({ tenantId, setEnv = false }) {
  try {
    const projectSetupDetails = await setupProjectWithGitHub(tenantId);
    if (setEnv) {
      await setEnvForProject({ projectId: projectSetupDetails.id });
    }
    const deploymentDetails = await createAndCheckDeployment(tenantId);
    await updateDeployment({
      data: {
        "frontend.projectId": projectSetupDetails.id,
        "frontend.projectName": `attendance_system_${tenantId}`,
        "frontend.deployment.id": deploymentDetails.id,
        "frontend.deployment.url": deploymentDetails.inspectorUrl,
        "frontend.deployment.status": "initialized",
      },
      tenantId,
    });
  } catch (error) {
    throw error;
  }
}

module.exports = {deployFrontendApp, setEnvForProject,createAndCheckDeployment};
