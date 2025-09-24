const {
  ServiceDiscoveryClient,
  ListServicesCommand,
  ListNamespacesCommand,
  DeleteServiceCommand,
  DeleteNamespaceCommand,
} = require("@aws-sdk/client-servicediscovery");

const client = require("../utils/awsServicediscovery");

async function getNamespaceIdByName(namespaceName) {
  const list = await client.send(new ListNamespacesCommand({}));
  const match = list.Namespaces?.find((ns) => ns.Name === namespaceName);
  return match?.Id;
}

async function deleteAllServicesInNamespace(namespaceId) {
  const listServices = await client.send(new ListServicesCommand({}));

  if (
    !listServices ||
    !listServices?.Services ||
    listServices.Services.length === 0
  ) {
    console.log("No services found in namespace.");
    return;
  }

  for (const service of listServices.Services) {
    await client.send(new DeleteServiceCommand({ Id: service.Id }));
    console.log(`✅ Deleted service: ${service.Name}`);
  }
}

async function deleteNamespace(namespaceId) {
  const response = await client.send(
    new DeleteNamespaceCommand({ Id: namespaceId })
  );
  console.log(`🚀 Deletion initiated. OperationId: ${response.OperationId}`);
}

async function exuteNamepaceCleanup(namespaceName) {
  try {
    const namespaceId = await getNamespaceIdByName(namespaceName);
    if (!namespaceId) {
      console.log("Namespace not found.");
      return;
    }

    await deleteAllServicesInNamespace();
    await deleteNamespace(namespaceId);
  } catch (error) {
    console.error("Error executing namespace cleanup:", error.message);
    throw error;
  }
}



module.exports = {
  getNamespaceIdByName,
  deleteAllServicesInNamespace,
  deleteNamespace,
  exuteNamepaceCleanup
};
