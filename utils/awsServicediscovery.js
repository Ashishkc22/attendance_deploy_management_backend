const { ServiceDiscoveryClient } = require("@aws-sdk/client-servicediscovery");

const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

const client = new ServiceDiscoveryClient({
  region: process.env.AWS_REGION,
  credentials: accessKeyId
    ? {
        accessKeyId,
        secretAccessKey,
      }
    : undefined, // if running in AWS, use IAM role automatically
});

module.exports = client;
