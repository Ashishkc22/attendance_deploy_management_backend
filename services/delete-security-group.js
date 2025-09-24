const { DeleteSecurityGroupCommand } = require("@aws-sdk/client-ec2")
const EC2Client = require("../utils/awsEC2Client");

async function deleteSecurityGroup(groupId) {
  try {
    const command = new DeleteSecurityGroupCommand({
      GroupId: groupId,
    });

    await EC2Client.send(command);
    console.log(`✅ Deleted Security Group: ${groupId}`);
  } catch (error) {
    console.error(`❌ Error deleting security group ${groupId}:`, error.message);
  }
}

module.exports = { deleteSecurityGroup };