const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");
require("dotenv").config();

async function createAdmin() {
    try {
        const email = "admin@example.com";
        const password = process.env.ADMIN_PASSWORD;

        if (!password || password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72) {
            throw new Error("Use a password of at least 12 characters and at most 72 bytes");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.create({
            email,
            password: hashedPassword
        });

        console.log("Admin created successfully!");

    } catch (error) {
        console.log(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();