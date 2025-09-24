// const axios = require("axios");
// const NEON_API_BASE = process.env.NEON_API_BASE;
// const buildConnectionString = require("../utils/db.neon");


// async function createTenantDatabaseProject(tenantId) {
//   const projectName = `tenant_${tenantId}`;
//   const headers = {
//     Authorization: `Bearer ${process.env.NEON_API_KEY}`,
//     "Content-Type": "application/json",
//   };
//   const response = await axios.post(
//     `${process.env.NEON_API_BASE}/projects`,
//     {
//       project: {
//         pg_version: 17,
//         name: projectName,
//       },
//     },
//     {
//       headers: headers,
//     }
//   );

//   if (response.status !== 201) {
//     throw new Error("Failed to create database on Neon");
//   }

//   //   const connectionUrl = `postgresql://${process.env.PG_USER}:${process.env.PG_PASSWORD}@${PROJECT_ID}.neon.${REGION}.neon.tech/${dbName}?sslmode=require`;

//   return response;
// }



// module.exports = createNeonProjectAndDatabases;
