const deleteSecurityGroup = require("./delete-security-group");
const { exuteNamepaceCleanup } = require("./delete-namespace");
const { stopAndDeleteCluster } = require("./delete-aws-cluster");

async function stopAndDeleteDeployedTenantResources({
  tenantId,
  namespaceName,
  groupId,
  clusterName,
  clusterServicesArn,
  taskNames = [],
}) {
  try {
    console.info(`Stopping and deleting resources for tenant ${tenantId}`);

    console.info(
      `1. Deleting namespace and its services for tenant ${tenantId}`
    );
    await exuteNamepaceCleanup(namespaceName);

    console.info(`2. Deleting security groups for tenant ${tenantId}`);

    await deleteSecurityGroup(groupId);

    console.info(
      `3. Stopping and deleting AWS ECS cluster for tenant ${tenantId}`
    );
    await stopAndDeleteCluster({ clusterName, clusterServicesArn, taskNames });

    console.info(
      `All resources for tenant ${tenantId} have been stopped and deleted.`
    );
  } catch (error) {
    console.error(
      "Error stopping and deleting deployed tenant resources:",
      error.message
    );
    throw error;
  }
}

module.exports = stopAndDeleteDeployedTenantResources;
