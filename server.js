const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

const tenantRoutes = require("./routes/tenantRoutes");
const deployRoutes = require("./routes/deployRoutes");
const testFront = require("./services/deploy-frontend.vercel")
dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Tenant Deployer API Running"));

app.use("/api", tenantRoutes);
app.use("/api/deploy", deployRoutes);
app.get("/frontend", async (req) => {
    try {
        await testFront({tenantId:req.query.tenantId})
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
