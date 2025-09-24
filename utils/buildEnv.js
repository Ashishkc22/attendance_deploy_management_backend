const { generateKeyPairSync } = require("crypto");

const AuthEnv = {
  PORT: "3001",
  NODE_ENV: "production",
  SERVICE_NAME: "auth-service",
  ALLOWED_ORIGINS: "*", //add when user-service is deployed
  DATABASE_URL: "",
  REDIS_URL: "redis://localhost:6379", //add when redis task is deployed
  JWT_TOKEN_PRIVATE_KEY: "",
  JWT_TOKEN_PUBLIC_KEY: "",
  EMAIL_USER: "",
  EMAIL_PASS: "",
  FRONTEND_BASE_URL: "",
};

const UserMgmtEnv = {
  NODE_ENV: "production",
  PORT: "3002",
  SERVICE_NAME: "user-management-service",
  ALLOWED_ORIGINS: "*", //add when auth-service is deployed
  DATABASE_URL: "",
  JWT_TOKEN_PUBLIC_KEY: "",
  CLIENT_ID: "",
  CLIENT_SECRET: "",
  AUTH_SERVICE_URL: "",
  REDIS_URL: "redis://localhost:6379", //add when redis task is deployed
};

const envTypes = {
  auth: AuthEnv,
  userMgmt: UserMgmtEnv,
};

function generateTokenSecret() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: "spki", // Recommended for JWT
      format: "pem",
    },
    privateKeyEncoding: {
      type: "pkcs8", // Recommended for JWT
      format: "pem",
    },
  });
  return { publicKey, privateKey };
}

function buildEnvValues(type) {
  if (envTypes[type]) {
    const envTemplate = envTypes[type];
    const envValues = { ...envTemplate };

    // Generate JWT keys if required
    if (type === "auth") {
      const { publicKey, privateKey } = generateTokenSecret();
      envValues.JWT_TOKEN_PRIVATE_KEY = privateKey;
      envValues.JWT_TOKEN_PUBLIC_KEY = publicKey;
    }

    return envValues;
  } else {
    throw new Error(`Unknown environment type: ${type}`);
  }
}

module.exports = { buildEnvValues };
