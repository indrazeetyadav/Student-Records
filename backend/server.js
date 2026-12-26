const Student = require("./models/Student");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Student Management Backend is running!");
});

app.post("/api/students", async (req, res) => {
    try {
        const student = new Student(req.body);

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

app.delete("/api/students/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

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

app.put("/api/students/:id", async (req, res) => {
    try {
        const { rollNo, name, course, status } = req.body;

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