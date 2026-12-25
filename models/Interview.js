
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        departmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },

        roleName: {
            type: String,
            required: true,
            trim: true
        },

        experienceLevel: {
            type: String,
            enum: ["Fresher", "1-2 Years", "3+ Years"],
            required: true
        },

        difficulty: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Beginner"
        },

        interviewType: {
            type: String,
            enum: ["Mixed", "Technical", "Behavioral", "Objective"],
            default: "Mixed"
        },

        language: {
            type: String,
            enum: ["Hindi", "English"],
            default: "English"
        },

        duration: {
            type: Number,
            default: 15
        },

        totalQuestions: {
            type: Number,
            default: 10
        },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed", "Cancelled"],
            default: "Pending"
        },

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Interview = mongoose.model("Interview", interviewSchema);

module.exports = Interview;
