const express = require("express");
const { triggerDeployment, getDeploymentStatus,getDetployments } = require("../controllers/deployController");

const router = express.Router();

router.post("/:tenantId", triggerDeployment);
router.get("/:tenantId/status", getDeploymentStatus);
router.get("/", getDetployments);

module.exports = router;
