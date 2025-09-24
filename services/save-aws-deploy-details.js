const AWSSecuritygroup = require("../models/AWSSecuritygroup");
async function saveAWSSecurityGroup(securityGroup) {
  try {
    const res = new AWSSecuritygroup(securityGroup);
    await res.save();
    console.log("AWS Security Group saved successfully");
  } catch (error) {
    console.error("Error saving AWS Security Group:", error.message);
    throw error;
  }
}

module.exports = { saveAWSSecurityGroup };
