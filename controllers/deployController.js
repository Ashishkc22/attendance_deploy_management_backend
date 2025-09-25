const Deployment = require("../models/Deployment");
// const vecelService = require("../services/vecelService");
const Tenant = require("../models/Tenant");
const {
  createNeonProjectAndDatabases,
} = require("../services/neon-services.DB");
const { deployTenantApp } = require("../services/deploy-aws");
const { deployFrontendApp } = require("../services/deploy-frontend.vercel");

const triggerDeployment = async (req, res) => {
  const { tenantId } = req.params;
  if (!tenantId) {
    return res.status(400).json({ error: "Missing tenantId parameter" });
  }
  const tenant = await Tenant.findOne({ tenantId });
  if (!tenant) {
    return res.status(404).json({ error: "Tenant not found" });
  }

  // create DB
  createNeonProjectAndDatabases(tenantId).then(async ({authDBUrl, userDBUrl}) => {
    try {
      const deployment = new Deployment({
        tenantId: tenantId,
        backend: {
          env: {
            auth: {
              AUTH_DB_URL: authDBUrl,
            },
            user: {
              USER_DB_URL: userDBUrl,
            },
          },
        },
        status: "in-progress",
        logs: "Deployment started...",
      });
      await deployment.save();

      await deployFrontendApp({ tenantId });
      // Deploy backend
      deployTenantApp(tenantId);
    } catch (error) {
      throw error;
    }
  }).catch((error) => { console.error("Error creating DBs:", error.message)});

  res.json({
    message: "Deployment triggered",
  });
};

const getDeploymentStatus = async (req, res) => {
  const { tenantId } = req.params;
  const latestDeployment = await Deployment.findOne({ tenant: tenantId }).sort({
    createdAt: -1,
  });
  res.json(latestDeployment || { status: "no deployment yet" });
};

const getDetployments = async (req, res, next) => {
  try {
    const detployments = await Deployment.find();
    res.status(200).json({ data: detployments });
  } catch (error) {
    next(error);
  }
};

module.exports = { triggerDeployment, getDeploymentStatus, getDetployments };
