require("dotenv").config();
const API_KEY = process.env.NEON_API_KEY;
const PG_USER = process.env.NEON_OWNER_NAME;
const PG_PASSWORD = process.env.NEON_PASSWORD;
const NEON_API_BASE = process.env.NEON_API_BASE;
const axiosUtil = require("./axios");
const axios = require("axios");

async function getEndpointHost(projectId, endpointId) {
  try {
    const url = `${NEON_API_BASE}/projects/${projectId}/endpoints/${endpointId}`;
    const token = process.env.NEON_API_KEY;
    const res = await axiosUtil.getRequest(url, token);
    return res.data.endpoint.host;
  } catch (error) {
    console.error("�� Error:", error.message);
    throw new Error("Failed to fetch Neon DB endpoint host");
  }
}

async function buildConnectionString(projectId, dbName, endpointId) {
  // dbResponse is the response object for each DB creation
  // const dbName = dbResponse.database.name;
  // const endpointId = dbResponse.operations[0].endpoint_id;

  // Get endpoint host
  let host = await getEndpointHost(projectId, endpointId);
  if (!host) {
    throw new Error("Failed to retrieve endpoint host");
  }

  const sHost = host.split(".");
  sHost[0] = `${sHost[0]}-pooler`;

  host = sHost.join(".");
  // Build connection string
  return `postgresql://${process.env.NEON_OWNER_NAME}:${encodeURIComponent(
    process.env.NEON_PASSWORD
  )}@${host}/${dbName}?sslmode=require`;
}

module.exports = { buildConnectionString };
