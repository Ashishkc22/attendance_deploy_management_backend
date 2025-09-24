const { EC2Client } = require("@aws-sdk/client-ec2");

const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

const ec2Client = new EC2Client({
  region: process.env.AWS_REGION,
  credentials: accessKeyId
    ? {
        accessKeyId,
        secretAccessKey,
      }
    : undefined, // if running in AWS, use IAM role automatically
});

module.exports = ec2Client;
