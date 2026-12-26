const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    rollNo: {
        type: Number,
        required: true,
        unique: true,
        min: 1
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    course: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);