const { buildEnvValues, generateTokenSecret } = require("../utils/buildEnv");
const { decrypt } = require("../utils/encryptAndDecrypt");
const Secrests = require("../models/secrets");
const Deployment = require("../models/Deployment");

async function getEnv(tenantId) {
  try {
    const authEnv = buildEnvValues("auth");
    const userEnv = buildEnvValues("userMgmt");

    const authServiceUrl = `http://auth.tenant-${tenantId}.local:3001`;
    const userServiceUrl = `http://user.tenant-${tenantId}.local:3002`;

    userEnv.JWT_TOKEN_PUBLIC_KEY = authEnv.JWT_TOKEN_PUBLIC_KEY;

    const secrests = await Secrests.findById("68d125f01daf5cfcd926e3fe").lean();
    if (!secrests) {
      throw new Error("Secrests not found");
    }

    userEnv.CLIENT_ID = decrypt(secrests.CLIENT_ID);
    userEnv.CLIENT_SECRET = decrypt(secrests.CLIENT_SECRET);

    authEnv.EMAIL_USER = decrypt(secrests.EMAIL_USER);
    authEnv.EMAIL_PASS = decrypt(secrests.EMAIL_PASS);

    const deploymentDetails = await Deployment.findOne({ tenantId }).lean();
    authEnv.DATABASE_URL = deploymentDetails.backend.env.auth.AUTH_DB_URL;
    userEnv.DATABASE_URL = deploymentDetails.backend.env.user.USER_DB_URL;

    authEnv.FRONTEND_BASE_URL = deploymentDetails?.frontend?.deployment?.url || "";

    userEnv.AUTH_SERVICE_URL = authServiceUrl;

    const authKeyValue = Object.entries(authEnv).map(([key, value]) => ({
      name: key,
      value,
    }));
    const userKeyValue = Object.entries(userEnv).map(([key, value]) => ({
      name: key,
      value,
    }));
    return { authEnv: authKeyValue, userEnv: userKeyValue };
  } catch (error) {
    console.error("Error fetching environment variables:", error.message);
    throw error;
  }
}

module.exports = getEnv;
