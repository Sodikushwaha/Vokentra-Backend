
const mongoose = require("mongoose");

const interviewResultSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        interviewId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Interview",
            required: true,
            unique: true
        },

        questions: [
            {
                question: {
                    type: String,
                    required: true
                },

                answer: {
                    type: String,
                    default: ""
                },

                options: [
                    {
                        type: String
                    }
                ],

                aiFeedback: {
                    type: String,
                    default: ""
                },

                idealAnswer: {
                    type: String,
                    default: ""
                },

                score: {
                    type: Number,
                    min: 0,
                    max: 100,
                    default: 0
                }
            }
        ],

        technicalScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        communicationScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        answerQualityScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        relevanceScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        overallScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        strengths: [
            {
                type: String
            }
        ],

        weaknesses: [
            {
                type: String
            }
        ],

        suggestions: [
            {
                type: String
            }
        ],

        overallFeedback: {
            type: String,
            default: ""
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

const InterviewResult = mongoose.model(
    "InterviewResult",
    interviewResultSchema
);

module.exports = InterviewResult;
