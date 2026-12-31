const path = require("path");
const Admin = require("./models/Admin");
const Student = require("./models/Student");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");
const auth = require("./middleware/auth");

require("dotenv").config();

const app = express();

const CLIENT_ORIGIN =
    process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({
    origin: CLIENT_ORIGIN,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

app.use("/api", (req, res, next) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (
        !safeMethods.includes(req.method) &&
        req.headers.origin !== CLIENT_ORIGIN
    ) {
        return res.status(403).json({
            message: "Origin not allowed"
        });
    }

    next();
});

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
};

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        message: "Too many login attempts"
    }
});

if (process.env.NODE_ENV !== "production") {
    app.get("/", (req, res) => {
        res.send("Student Management Backend is running!");
    });
}

// Login
app.post("/api/auth/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Invalid login details"
            });
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        const passwordMatches = Boolean(
            admin && await bcrypt.compare(password, admin.password)
        );

        // Temporary login diagnostics
        console.log("Login diagnostic:", {
            database: mongoose.connection.name,
            collection: Admin.collection.name,
            adminFound: Boolean(admin),
            passwordMatches: passwordMatches
        });

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                sub: admin._id.toString(),
                ver: admin.tokenVersion ?? 0
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "1h"
            }
        );

        res.cookie("token", token, {
            ...cookieOptions,
            maxAge: 60 * 60 * 1000
        });

        res.status(200).json({
            message: "Login successful"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});

// Verify authentication
app.get("/api/auth/me", auth, (req, res) => {
    res.json({
        authenticated: true,
        adminId: req.adminId
    });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token", cookieOptions);

    res.json({
        message: "Logged out successfully"
    });
});

const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        message: "Too many password change attempts"
    }
});

// Change password
app.put("/api/auth/password", auth, passwordLimiter, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            newPassword.length < 12 ||
            Buffer.byteLength(currentPassword, "utf8") > 72 ||
            Buffer.byteLength(newPassword, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Invalid password. Use at least 12 characters for the new password."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different"
            });
        }

        const admin = await Admin.findById(req.adminId)
            .select("+password");

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        const updated = await Admin.findOneAndUpdate(
            {
                _id: admin._id,
                password: admin.password
            },
            {
                $set: { password: hashedPassword },
                $inc: { tokenVersion: 1 }
            }
        );

        if (!updated) {
            return res.status(409).json({
                message: "Password has already changed"
            });
        }

        res.clearCookie("token", cookieOptions);

        res.status(200).json({
            message: "Password changed successfully. Please log in again."
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to change password"
        });
    }
});

// Protect all student APIs
app.use("/api/students", auth);

// Create student
app.post("/api/students", async (req, res) => {
    try {
        const { rollNo, name, course, status } = req.body || {};

        const student = new Student({
            rollNo,
            name,
            course,
            status
        });

        await student.save();

        res.status(201).json(student);

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Roll number already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Unable to save student"
        });
    }
});

// Read students
app.get("/api/students", async (req, res) => {
    try {
        const students = await Student.find();

        res.status(200).json(students);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch students"
        });
    }
});

// Delete student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete student"
        });
    }
});

// Update student
app.put("/api/students/:id", async (req, res) => {
    try {
        const { rollNo, name, course, status } = req.body || {};

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { rollNo, name, course, status },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(student);

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Roll number already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Unable to update student"
        });
    }
});

// Serve frontend in production
if (process.env.NODE_ENV === "production") {
    const frontendPath = path.join(
        __dirname,
        "../frontend/dist"
    );

    app.use(express.static(frontendPath));

    app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
        res.sendFile(
            path.join(frontendPath, "index.html")
        );
    });
}

// Database connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");
        console.log("Connected database:", mongoose.connection.name);

        app.listen(process.env.PORT, () => {
            console.log("Server running on port " + process.env.PORT);
        });
    })
    .catch((error) => {
        console.log("Database connection failed:", error);
        process.exit(1);
    });