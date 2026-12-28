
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

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

app.use("/api", (req, res, next) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (!safeMethods.includes(req.method) &&
        req.headers.origin !== "http://localhost:5173") {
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

// Home route
app.get("/", (req, res) => {
    res.send("Student Management Backend is running!");
});

// Login
app.post("/api/auth/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== "string" ||
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Invalid login details"
            });
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!admin || !(await bcrypt.compare(password, admin.password))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { sub: admin._id.toString() },
            process.env.JWT_SECRET,
            { algorithm: "HS256", expiresIn: "1h" }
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

// Protect all student APIs
app.use("/api/students", auth);

// Create student
app.post("/api/students", async (req, res) => {
    try {
        const { rollNo, name, course, status } = req.body || {};

        const student = new Student({
            rollNo, name, course, status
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

// Database connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(process.env.PORT, () => {
            console.log("Server running on port " + process.env.PORT);
        });
    })
    .catch((error) => {
        console.log("Database connection failed:", error);
        process.exit(1);
    });
