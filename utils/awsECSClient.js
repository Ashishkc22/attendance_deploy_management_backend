const { ECSClient } = require("@aws-sdk/client-ecs");

const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

const ecsClient = new ECSClient({
  region: process.env.AWS_REGION,
  credentials: accessKeyId
    ? {
        accessKeyId,
        secretAccessKey,
      }
    : undefined, // if running in AWS, use IAM role automatically
});

module.exports = ecsClient;
