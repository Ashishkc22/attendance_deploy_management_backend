// const sseManager = require("../utils/sseManager");
// const vercelService = require("./deploy.vercel");
// const Deployment = require("../models/Deployment");
// const { default: mongoose } = require("mongoose");

// // create DB repo


// const triggerDeployment = async (tenantId) => {
//     try {
//          sseManager.sendEvent(tenantId, `deploy-status-${tenantId}`,{
//             frontend: {
//                 step: "Creating project on Vercel",
//                 status: "in-progress",
//             }
//         });
//         // create project on vercel
//         const vecelProject = await vercelService.setupProjectWithGitHub(tenantId)
//         const deployment = await Deployment({
//             tenant: mongoose.Types.ObjectId(tenantId),
//             frontend: {
//                 processId: vecelProject.id,
//                 projectName: vecelProject.name,
//                 isEnvUpdated: false,
//             }
//         })
//         sseManager.sendEvent(tenantId, `deploy-status-${tenantId}`,{
//             frontend: {
//                 step: "Project created on Vercel",
//                 status: "success",
//                 projectId: vecelProject.id,
//                 projectName: vecelProject.name,
//             }
//         });

//         // start backend deployment on AWS -- IGNORE ---
//         sseManager.sendEvent(tenantId, `deploy-status-${tenantId}`,{
//             frontend: {
//                 step: "Backend deployment on AWS",
//                 status: "in-progress"
//             }
//         });



//     } catch (error) {
//         throw new Error("Deployment failed: " + error.message);
//     }
// }


// module.exports = deployTenant;
