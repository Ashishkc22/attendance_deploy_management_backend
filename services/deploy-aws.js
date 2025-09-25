const AWSECSCLient = require("../utils/awsECSClient");
const { saveAWSSecurityGroup } = require("./save-aws-deploy-details");
const updateDeployment = require("./update-deployment");
const AWSEC2Client = require("../utils/awsEC2Client");
const {
  DescribeVpcsCommand,
  DescribeSubnetsCommand,
  CreateSecurityGroupCommand,
  AuthorizeSecurityGroupIngressCommand,
} = require("@aws-sdk/client-ec2");
const {
  RegisterTaskDefinitionCommand,
  CreateServiceCommand,
  CreateClusterCommand,
  DeleteClusterCommand,
  StopTaskCommand,
  DeregisterTaskDefinitionCommand,
} = require("@aws-sdk/client-ecs");
const {
  ListServicesCommand,
  CreateServiceCommand: CreateServiceCommandCloudMap,
  CreatePrivateDnsNamespaceCommand,
  GetOperationCommand,
} = require("@aws-sdk/client-servicediscovery");
const ServiceDiscoveryClient = require("../utils/awsServicediscovery");
const getAuthEnv = require("./getEnv");
const eventBud = require("../config/eventBud")

const VPC_ID = process.env.AWS_VPC_ID; // Replace with your VPC ID
const EXECUTION_ROLE_ARN = process.env.AWS_EXECUTION_ROLE_ARN; // Replace with your actual execution role ARN

const AUTH_IMAGE = process.env.AUTH_IMAGE; // Replace with your actual auth service image
const USER_MGMT_IMAGE = process.env.USER_MGMT_IMAGE; // Replace with your actual user management service image

async function createSecurityGroup({ tenantId, ports = [3001, 3002] }) {
  try {
    const vpcId = VPC_ID; // Replace with your actual VPC ID
    const groupName = `fargate-${tenantId}`;
    const description = "Security group for Fargate service tenant " + tenantId;

    // 1. Create the Security Group
    const createGroupCommand = new CreateSecurityGroupCommand({
      Description: description,
      GroupName: groupName,
      VpcId: vpcId,
    });

    const createGroupResponse = await AWSEC2Client.send(createGroupCommand);
    const securityGroupId = createGroupResponse.GroupId;

    // 2. Set Ingress Rules
    const ingressCommand = new AuthorizeSecurityGroupIngressCommand({
      GroupId: securityGroupId,
      IpPermissions: ports.map((p) => ({
        IpProtocol: "tcp",
        FromPort: p,
        ToPort: p,
        IpRanges: [{ CidrIp: "0.0.0.0/0", Description: "Allow HTTP" }],
      })),
    });

    const res = await AWSEC2Client.send(ingressCommand);
    // await saveAWSSecurityGroup({
    //   tenantId: Mongoose.Types.ObjectId(tenantId),
    //   securityGroupId: securityGroupId,
    //   groupName: groupName,
    //   description,
    //   vpcId: vpcId,
    //   SecurityGroupArn: createGroupResponse.SecurityGroupArn,
    //   rules: res.SecurityGroupRules.map((rule) => ({
    //     type: "ingress",
    //     protocol: rule.IpProtocol,
    //     fromPort: rule.FromPort,
    //     toPort: rule.ToPort,
    //     cidr: rule.CidrIpv4,
    //     SecurityGroupRuleArn: rule.SecurityGroupRuleArn,
    //   })),
    // });
    return securityGroupId;
  } catch (error) {
    console.error("Error:", error.message);
    throw error;
  }
}

async function getDefaultVPC() {
  try {
    const vpcsData = await AWSEC2Client.send(
      new DescribeVpcsCommand({
        Filters: [{ Name: "isDefault", Values: ["true"] }],
      })
    );

    if (!vpcsData.Vpcs || vpcsData.Vpcs.length === 0) {
      throw new Error("No default VPC found");
    }
    console.log("vpcsData", vpcsData);
    const defaultVpc = vpcsData.Vpcs[0];
    console.log("Default VPC ID:", defaultVpc.VpcId);

    // 2. Get subnets in the default VPC
    const subnetsData = await AWSEC2Client.send(
      new DescribeSubnetsCommand({
        Filters: [{ Name: "vpc-id", Values: [defaultVpc.VpcId] }],
      })
    );
    const subnetIds = subnetsData.Subnets.map((subnet) => subnet.SubnetId);
    console.log("Subnets in default VPC:", subnetIds);
    return { VpcId: defaultVpc.VpcId, subnetIds };
  } catch (error) {
    console.error("Error:", error.message);
  }
}

async function createCluster(tenantId) {
  const clusterName = `tenant-${tenantId}-cluster`;
  try {
    // 1. Create ECS Cluster
    const command = new CreateClusterCommand({
      clusterName,
      tags: [
        {
          key: "tenantId",
          value: tenantId,
        },
      ],
    });
    const clusterResponse = await AWSECSCLient.send(command);
    console.log(`Created ECS Cluster: ${clusterName}`);
    console.log("clusterResponse", clusterResponse);

    return clusterName;
  } catch (error) {
    deleteCluster(clusterName);
    console.error("�� Error:", error.message);
    throw error;
  }
}

async function listServices() {
  try {
    const command = new ListServicesCommand({});
    const result = await ServiceDiscoveryClient.send(command);
    result.Services.forEach((svc) => {
      console.log(`${svc.Name} — ${svc.Arn}`);
    });
  } catch (error) {
    console.error("Error listing services:", error.message);
    throw error;
  }
}

async function createNamespace(tenantId, vpcId) {
  try {
    const command = new CreatePrivateDnsNamespaceCommand({
      Name: `tenant-${tenantId}.local`, // e.g., tenant123.local
      Vpc: vpcId, // Your VPC ID
      Description: `Namespace for tenant ${tenantId}`,
    });
    const response = await ServiceDiscoveryClient.send(command);
    console.log("Namespace ID:", response);
    console.log("Namespace created:", response.OperationId);
    return response.OperationId;
  } catch (error) {
    console.error("Error creating namespace:", error.message);
    throw error;
  }
}

async function createCloudMapService(tenantId, serviceName, NamespaceId) {
  try {
    const command = new CreateServiceCommandCloudMap({
      Name: serviceName, // e.g., 'user', 'auth'
      NamespaceId, // ← ID of tenant123.local namespace (not ARN)
      DnsConfig: {
        NamespaceId,
        RoutingPolicy: "MULTIVALUE",
        DnsRecords: [
          {
            Type: "A",
            TTL: 60,
          },
        ],
      },
      HealthCheckCustomConfig: {
        FailureThreshold: 1,
      },
    });

    const response = await ServiceDiscoveryClient.send(command);
    console.log("Service created:", response);
    console.log(
      `Service "${serviceName}" created for tenant${tenantId}:`,
      response.Service.Arn
    );
    return response;
  } catch (error) {
    console.error("Error creating Cloud Map service:", error.message);
    throw error;
  }
}

async function createService({
  clusterName,
  serviceName,
  taskDefinition,
  SECURITY_GROUP,
  VPC_SUBNETS,
  serviceArn,
  port,
  cloudMapServiceName,
}) {
  try {
    const command = new CreateServiceCommand({
      cluster: clusterName,
      serviceName,
      taskDefinition,
      launchType: "FARGATE",
      desiredCount: 1,
      networkConfiguration: {
        awsvpcConfiguration: {
          subnets: VPC_SUBNETS,
          assignPublicIp: "ENABLED",
          securityGroups: [SECURITY_GROUP],
        },
        serviceRegistries: [
          {
            registryArn: serviceArn, // ← From Cloud Map
            containerName: cloudMapServiceName, // must match task definition
            containerPort: port,
          },
        ],
      },
    });
    const serviceDetails = await AWSECSCLient.send(command);
    console.log("serviceDetails", serviceDetails);
    return serviceDetails;
  } catch (error) {
    console.error("Error:", error.message);
    throw error;
  }
}

async function createTaskDefinition({
  family,
  name,
  executionRoleArn,
  port,
  cpu = "256",
  memory = "512",
  protocol = "tcp",
  taskImage,
  environment,
  logInfo,
}) {
  try {
    const command = new RegisterTaskDefinitionCommand({
      family,
      requiresCompatibilities: ["FARGATE"],
      networkMode: "awsvpc",
      cpu,
      memory,
      executionRoleArn,
      containerDefinitions: [
        {
          name: "redis",
          image: "redis:7-alpine", // or your custom redis image
          essential: true, // optional (so task can still run if Redis crashes)
          portMappings: [
            {
              containerPort: 6379,
              protocol: "tcp",
            },
          ],
        },
        {
          name,
          image: taskImage,
          essential: true,
          cpu: 256,
          memory: 512,
          portMappings: [
            {
              containerPort: port,
              hostPort: port,
              protocol,
            },
          ],
          ...(environment.length ? { environment: environment } : {}),
          dependsOn: [
            {
              containerName: "redis",
              condition: "START", // 👈 Wait until redis container starts
            },
          ],
          logConfiguration: logInfo,
        },
      ],
    });
    const response = await AWSECSCLient.send(command);
    console.log("Task definition registered:", response);
    return response;
  } catch (error) {
    console.error("Error:", error.message);
    throw error;
  }
}

async function stopTask(clusterName, taskId) {
  try {
    const command = new StopTaskCommand({
      cluster: clusterName,
      task: taskId,
      reason: "Stopping task via SDK",
    });

    const response = await AWSECSCLient.send(command);
    console.log("Task stopped:", response);
  } catch (error) {
    console.error("Error stopping task:", error);
  }
}

async function deleteTaskDefinition({
  clusterName,
  taskId,
  taskDefinitionArn,
}) {
  try {
    await stopTask(clusterName, taskId);
    const command = new DeregisterTaskDefinitionCommand({
      taskDefinition: taskDefinitionArn,
    });

    const response = await AWSECSCLient.send(command);
    console.log("Task definition deregistered:", response);
  } catch (error) {
    console.error("Error deleteTaskDefinition :", error.message);
    throw error;
  }
}

async function deleteCluster(clusterName) {
  try {
    const command = new DeleteClusterCommand({
      cluster: clusterName,
    });
    const response = await AWSECSCLient.send(command);
    console.log("Cluster deleted:", response);
    return response;
  } catch (error) {
    console.error("Error deleteCluster :", error.message);
    throw error;
  }
}

async function deployTenantApp(tenantId) {
  try {
    await updateDeployment({ data: { status: "in-progress" }, tenantId });
    console.info("Starting deployment for tenant:", tenantId);

    console.info("Creating Security Group...");
    // // 1. Create Security Group
    const SECURITY_GROUP = await createSecurityGroup({
      tenantId,
      ports: [3001, 3002],
    });

    console.info("Security Group created:");

    console.info("Getting VPCID and subnetIds");

    // // 2. Get Default VPC and Subnets
    const { VpcId, subnetIds: VPC_SUBNETS } = await getDefaultVPC();

    console.info("VPCID:", VpcId);

    console.info("Creating Cluster...");
    // 3. Create ECS Cluster
    const clusterName = await createCluster(tenantId);

    console.info("Creating Nampe space...");
    //  setup namespace and DNS namespace
    const operationId = await createNamespace(tenantId, VpcId);
    const namespaceDetails = await waitForNamespaceCreation(operationId);
    console.info("Namespace created");

    console.info("Creating Service for Auth Cloud Map Service ...");
    const authCloudMapServiceDetails = await createCloudMapService(
      tenantId,
      "auth",
      namespaceDetails.Operation.Targets.NAMESPACE
    );

    console.info("Creating Service for User Cloud Map Service ...");

    const userCloudMapServiceDetails = await createCloudMapService(
      tenantId,
      "user",
      namespaceDetails.Operation.Targets.NAMESPACE
    );

    // // 7. Create Service for User Management Service
    const { authEnv, userEnv } = await getAuthEnv(tenantId);

    console.info("Creating Auth Task Definitions...");

    // // 4. Create Task Definition for Auth Service
    const authTaskDef = await createTaskDefinition({
      family: `auth-service-${tenantId}`,
      name: "auth-service",
      executionRoleArn: EXECUTION_ROLE_ARN,
      port: 3001,
      cpu: "256",
      memory: "512",
      protocol: "tcp",
      taskImage: AUTH_IMAGE,
      environment: authEnv,
      logInfo: {
        logDriver: "awslogs",
        options: {
          "awslogs-group": "auth_server",
          "awslogs-region": "ap-south-1", // e.g., "us-east-1"
          "awslogs-stream-prefix": `AuthService-${tenantId}`,
        },
      },
    });

    console.info("Creating User Task Definitions...");
    // // 5. Create Task Definition for User Management Service
    const userTaskDef = await createTaskDefinition({
      family: `user-management-service-${tenantId}`,
      name: "user-management-service",
      executionRoleArn: EXECUTION_ROLE_ARN,
      port: 3002,
      cpu: "256",
      memory: "512",
      protocol: "tcp",
      taskImage: USER_MGMT_IMAGE,
      environment: userEnv,
      logInfo: {
        logDriver: "awslogs",
        options: {
          "awslogs-group": "user_server",
          "awslogs-region": "ap-south-1", // e.g., "us-east-1"
          "awslogs-stream-prefix": `UserService-${tenantId}`,
        },
      },
    });

    console.info("Creating ECS service for Auth...");
    // // 6. Create Service for Auth Service
    const authService = await createService({
      clusterName,
      serviceName: `auth-service-${tenantId}`,
      taskDefinition: authTaskDef.taskDefinition.taskDefinitionArn,
      SECURITY_GROUP,
      VPC_SUBNETS,
      serviceArn: authCloudMapServiceDetails.Service.Arn,
      port: 3001,
      cloudMapServiceName: userCloudMapServiceDetails.Service.Name,
    });

    console.info("Creating ECS service for User...");

    // // 7. Create Service for User Management Service
    const userService = await createService({
      clusterName,
      serviceName: `user-management-service-${tenantId}`,
      taskDefinition: userTaskDef.taskDefinition.taskDefinitionArn,
      SECURITY_GROUP,
      VPC_SUBNETS,
      serviceArn: userCloudMapServiceDetails.Service.Arn,
      port: 3002,
      cloudMapServiceName: userCloudMapServiceDetails.Service.Name,
    });
    await updateDeployment({ data: { status: "deployed" }, tenantId });


    eventBud.emit("re-deploy-frontend",tenantId);

    return {
      SECURITY_GROUP,
      VpcId,
      VPC_SUBNETS,
      clusterName,
      authService,
      userService,
    };
  } catch (error) {
    await updateDeployment({
      data: { status: "failed", errorMessage: error.message },
      tenantId,
    });
    console.error("Error deploying tenant app:", error.message);
    throw error;
  }
}

async function waitForNamespaceCreation(operationId) {
  let operationStatus = "PENDING";

  while (operationStatus === "PENDING" || operationStatus === "SUBMITTED") {
    const command = new GetOperationCommand({ OperationId: operationId });
    const response = await ServiceDiscoveryClient.send(command);

    operationStatus = response.Operation.Status; // e.g., SUBMITTED, PENDING, SUCCESS, FAIL

    console.log(`Operation status: ${operationStatus}`);

    if (operationStatus === "SUCCESS") {
      // Namespace created successfully
      const namespaceId = response.Operation.Targets.NAMESPACE;
      console.log("NamespaceId:", namespaceId);
      return response;
    }

    if (operationStatus === "FAIL") {
      throw new Error("Namespace creation failed");
    }

    // Wait before polling again
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}

module.exports = {
  deployTenantApp,
};
