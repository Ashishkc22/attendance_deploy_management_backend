const axiosUtil = require("../utils/axios");
const dbUtil = require("../utils/db.neon");
const NEON_API_KEY = process.env.NEON_API_KEY;
const NEON_PROJECT_ID = process.env.NEON_PROJECT_ID;
const NEON_API_BASE = process.env.NEON_API_BASE;
const NEON_BRANCH_ID = process.env.NEON_BRANCH_ID;
const NEON_OWNER_NAME = process.env.NEON_OWNER_NAME;

// NEON API Endpoints
const CREATE_REPO_API = `${NEON_API_BASE}/projects/${NEON_PROJECT_ID}/branches/${NEON_BRANCH_ID}/databases`;

async function createNeonRepo(repoName) {
  try {
    const dbRes = await axiosUtil.postRequest(CREATE_REPO_API, NEON_API_KEY, {
      database: {
        name: repoName,
        owner_name: NEON_OWNER_NAME,
      },
    });
    return await dbUtil.buildConnectionString(
      NEON_PROJECT_ID,
      repoName,
      dbRes.data.operations[0].endpoint_id
    );
  } catch (error) {
    console.error("�� Error:", error.message);
    throw new Error("Failed to create Neon repo");
  }
}

async function createNeonProjectAndDatabases(tenantId) {
  try {
    const authDBUrl = await createNeonRepo(`auth_${tenantId}`);
    const userDBUrl = await createNeonRepo(`user_management_${tenantId}`);

    return {
      authDBUrl,
      userDBUrl,
    };
  } catch (error) {
    console.error("❌ Error:", error.message);
    throw error;
  }
}

module.exports = { createNeonProjectAndDatabases };
