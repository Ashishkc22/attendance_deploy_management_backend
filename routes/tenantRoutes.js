const express = require("express");
const { getTenants, createTenant,deleteTenant } = require("../controllers/tenantController");

const router = express.Router();

router.get("/get-tenants", getTenants);
router.post("/create-tenant", createTenant);
router.delete("/delete-tenant/:tenantId", deleteTenant)

module.exports = router;
