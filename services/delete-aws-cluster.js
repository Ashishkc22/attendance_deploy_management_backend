const ECSClient = require("../utils/awsECSClient");
const {
  UpdateServiceCommand,
  ListServicesCommand,
  DescribeServicesCommand,
  DeleteServiceCommand,
  DeleteClusterCommand,
  DeregisterTaskDefinitionCommand,
  ListTaskDefinitionsCommand,
} = require("@aws-sdk/client-ecs");

async function listClusterServices(clusterName) {
  try {
    const listCommand = new ListServicesCommand({
      cluster: clusterName,
      maxResults: 5, // Optional: adjust if many services
    });
    const listResponse = await ECSClient.send(listCommand);
    const serviceArns = listResponse.serviceArns;
    if (!serviceArns || serviceArns.length === 0) {
      return res.status(200).json({ services: [] });
    }
    // Step 2: Describe those services to get human-readable names and status
    const describeCommand = new DescribeServicesCommand({
      cluster: clusterName,
      services: serviceArns,
    });
    const describeResponse = await ECSClient.send(describeCommand);

    const runningServices = describeResponse.services
      .filter((service) => service.runningCount > 0)
      .map((service) => ({
        name: service.serviceName,
        status: service.status,
        desiredCount: service.desiredCount,
        runningCount: service.runningCount,
      }));

    return runningServices;
  } catch (error) {
    console.error("Error listing AWS services:", error);
    throw error;
  }
}

async function stopClusterServices(clusterName, serviceArn = []) {
  try {
    // Stop each running service by setting desiredCount to 0
    const stopPromises = serviceArn.map((service) =>
      ECSClient.send(
        new UpdateServiceCommand({
          cluster: clusterName,
          service: service,
          desiredCount: 0,
        })
      )
    );
    await Promise.all(stopPromises);
    console.log("Services stopped successfully");
    console.log("serviceList", serviceList);
    return true;
  } catch (error) {
    console.error("Error stopping AWS services:", error);
    throw error;
  }
}

const deleteServices = async (clusterName, serviceArns) => {
  try {
    const deletePromises = serviceArns.map((arn) => {
      return ECSClient.send(
        new DeleteServiceCommand({
          cluster: clusterName,
          service: arn,
        })
      );
    });

    await Promise.all(deletePromises);
    console.log("All services deleted.");
    return true;
  } catch (error) {
    console.error("Failed to delete services:", error.message);
    throw error;
  }
};

const deleteCluster = async (clusterNameOrArn) => {
  try {
    const command = new DeleteClusterCommand({
      cluster: clusterNameOrArn, // Can be cluster name or ARN
    });
    const response = await ECSClient.send(command);
    console.log("Cluster deleted successfully:", response);
    return response;
  } catch (error) {
    console.error("Failed to delete cluster:", error);
  }
};

async function listRevisions(familyName) {
  const command = new ListTaskDefinitionsCommand({
    familyPrefix: familyName,
    sort: "DESC", // Latest revision first
  });

  const response = await ECSClient.send(command);
  const taskDefArns = response.taskDefinitionArns || [];

  // Extract just the revision part
  const revisions = taskDefArns.map((arn) => arn.split(":").pop());

  console.log(`Revisions for "${familyName}":`, revisions);
  return taskDefArns;
}

async function deregisterTaskDefinition(taskDefArnOrName) {
  try {
    const taskDefinitionArns = await listRevisions(taskDefArnOrName);
    for (const taskDefArn of taskDefinitionArns) {
      const command = new DeregisterTaskDefinitionCommand({
        taskDefinition: taskDefArn, // e.g. "my-task-def:3" or full ARN
      });
      const response = await ECSClient.send(command);
      console.log(`Deregistered:`, response);
      console.log(`✅ Deregistered: ${taskDefArn}`);
    }
    console.log(
      `🎉 All revisions for ${taskDefArnOrName} have been deregistered.`
    );
    return taskDefinitionArns;
  } catch (error) {
    console.error("Error deregistering task definition:", error);
  }
}

async function stopAndDeleteCluster({
  clusterName,
  clusterServicesArn,
  taskNames = [],
}) {
  try {
    console.info("Stopping and deleting cluster services...");
    console.info("stoping cluster services...");
    await stopClusterServices(clusterName, clusterServicesArn);

    console.info("deleting cluster services...");
    await deleteServices(clusterName);

    console.info("deleting cluster...");
    await deleteCluster(clusterName);

    console.info("deregistering task definitions...");
    const deregisteredTasks = taskNames.map((t) => deregisterTaskDefinition(t));
    await Promise.all(deregisteredTasks);

    console.info("All cluster resources have been stopped and deleted.");
    return true;
  } catch (error) {
    console.error("Error listing task definitions:", error);
  }
}

module.exports = {
  listClusterServices,
  stopClusterServices,
  deleteServices,
  deleteCluster,
  deregisterTaskDefinition,
};
