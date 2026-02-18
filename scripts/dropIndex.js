const mongoose = require("mongoose");
require("dotenv").config();

const dropIndex = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/crm");
        console.log("Connected to MongoDB");

        const collection = mongoose.connection.collection("organizations");

        // List indexes to be sure
        const indexes = await collection.indexes();
        console.log("Current indexes:", indexes.map(idx => idx.name));

        if (indexes.some(idx => idx.name === "email_1")) {
            await collection.dropIndex("email_1");
            console.log("Successfully dropped index: email_1");
        } else {
            console.log("Index email_1 not found.");
        }

        await mongoose.disconnect();
        console.log("Disconnected");
        process.exit(0);
    } catch (error) {
        console.error("Error dropping index:", error);
        process.exit(1);
    }
};

dropIndex();
