const Router = require("express").Router();
const sseManager = require("../utils/sseManager");
const Tenant = require("../models/Tenant");

Router.get("/depolyment-status", async (req, res) => {
  try {
    const tenantId = req.query.tenantId;
    const tenantDetails = await Tenant.findById(tenantId);
    if (!tenantDetails) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.flushHeaders();

    sseManager.addClient(tenantId, res);

    req.on("close", () => {
      sseManager.removeClient(clientId);
      res.end();
    });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
    res.end();
  }
});

module.exports = Router;
