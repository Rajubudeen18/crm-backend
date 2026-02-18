require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const customerRoutes = require("./modules/customer/customer.routes");
const organizationRoutes = require("./modules/organization/organization.routes");
const authRoutes = require("./modules/auth/auth.routes");
const userRoutes = require("./modules/user/user.routes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/crm")
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch((err) => {
        console.log("MongoDB connection error:", err);
    });

// Routes
app.get("/", (req, res) => {
    res.send("CRM Backend is running");
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/customers", customerRoutes);
app.use("/organizations", organizationRoutes);

// Server start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
