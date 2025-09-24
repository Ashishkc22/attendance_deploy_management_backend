const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

const tenantRoutes = require("./routes/tenantRoutes");
const deployRoutes = require("./routes/deployRoutes");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Tenant Deployer API Running"));

app.use("/api", tenantRoutes);
app.use("/api/deploy", deployRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
