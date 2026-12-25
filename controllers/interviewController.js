
const mongoose = require("mongoose");

const Interview = require("../models/Interview");
const Department = require("../models/Department");
const InterviewResult = require("../models/InterviewResult");
const {
    generateLiveToken,
    generateInterviewQuestion,
    evaluateInterviewAnswer
} = require("../services/geminiService");


// GENERATE VOICE INTERVIEW TOKEN
// const createVoiceInterviewToken = async (req, res) => {
//     try {
//         const interviewId = req.params.id;
//         console.log("Interview ID:", interviewId);
// console.log("Logged-in User ID:", userId);

//         // Get logged-in user ID
//         const userId =
//             req.user?.id ||
//             req.user?._id ||
//             req.userId;

//         // Check authentication
//         if (!userId) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Please login first"
//             });
//         }

//         // Validate interview ID
//         if (!mongoose.isValidObjectId(interviewId)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid interview ID"
//             });
//         }

//         // Find interview belonging to logged-in user
//         const interview = await Interview.findOne({
//             _id: interviewId,
//             userId: userId
//         });

//         if (!interview) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Interview not found"
//             });
//         }

//         // Check interview status
//         if (interview.status !== "In Progress") {
//             return res.status(400).json({
//                 success: false,
//                 message: "Interview is not active"
//             });
//         }

//         // Generate Gemini temporary token
//         const tokenData = await generateLiveToken();

//         return res.status(200).json({
//             success: true,
//             message: "Voice interview token generated successfully",
//             interviewId: interview._id,
//             ...tokenData
//         });

//     } catch (error) {
//         console.error("Voice Token Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Unable to create voice interview session"
//         });
//     }
// };


const createVoiceInterviewToken = async (req, res) => {
    try {
        const interviewId = req.params.id;

        // Get logged-in user ID
        const userId =
            req.user?.id ||
            req.user?._id ||
            req.userId;

        // Debug logs
        console.log("Interview ID:", interviewId);
        console.log("Logged-in User ID:", userId);

        // Check authentication
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        // Validate interview ID
        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ID"
            });
        }

        // Find interview belonging to logged-in user
        const interview = await Interview.findOne({
            _id: interviewId,
            userId: userId
        });

        console.log("Interview Found:", interview);

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found"
            });
        }

        // Check interview status
        if (interview.status !== "In Progress") {
            return res.status(400).json({
                success: false,
                message: "Interview is not active"
            });
        }

        // Generate Gemini temporary token
        const tokenData = await generateLiveToken();

        return res.status(200).json({
            success: true,
            message: "Voice interview token generated successfully",
            interviewId: interview._id,
            ...tokenData
        });

    } catch (error) {
        console.error("Voice Token Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create voice interview session"
        });
    }
};



// START INTERVIEW
const startInterview = async (req, res) => {
    try {
        const {
            departmentId,
            roleName,
            experienceLevel,
            difficulty,
            interviewType,
            language,
            duration,
            totalQuestions
        } = req.body;

        // User ID from authentication middleware
        const userId = req.user?.id || req.user?._id || req.userId;

        if (!userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        if (!departmentId || !roleName || !experienceLevel) {
            return res.status(400).json({
                message: "Department, role and experience are required"
            });
        }

        if (!mongoose.isValidObjectId(departmentId)) {
            return res.status(400).json({
                message: "Invalid department ID"
            });
        }

        // Check department
        const department = await Department.findOne({
            _id: departmentId,
            isActive: true
        });

        if (!department) {
            return res.status(404).json({
                message: "Department not found or inactive"
            });
        }

        // Check selected role
        const selectedRole = department.roles.find(
            (role) =>
                role.roleName === roleName &&
                role.isActive
        );

        if (!selectedRole) {
            return res.status(400).json({
                message: "Selected role is not available"
            });
        }

        // Create interview
        const newInterview = new Interview({
            userId,
            departmentId,
            roleName,
            experienceLevel,
            difficulty,
            interviewType,
            language,
            duration,
            totalQuestions,
            status: "In Progress",
            startedAt: new Date()
        });

        await newInterview.save();

        // Create empty result document
        await InterviewResult.create({
            userId,
            interviewId: newInterview._id,
            questions: [],
            completedAt: null
        });

        res.status(201).json({
            message: "Interview started successfully",
            interview: newInterview
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// GET INTERVIEW BY ID
const getInterviewById = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId;

        const interview = await Interview.findOne({
            _id: req.params.id,
            userId
        }).populate("departmentId", "departmentName");

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        res.status(200).json({
            interview
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// GET USER INTERVIEW HISTORY
const getUserInterviews = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId;

        const interviews = await Interview.find({ userId })
            .populate("departmentId", "departmentName")
            .sort({ createdAt: -1 });

        const results = await InterviewResult.find({
            userId,
            interviewId: { $in: interviews.map((interview) => interview._id) }
        });

        const resultByInterview = new Map(
            results.map((result) => [String(result.interviewId), result])
        );

        const enrichedInterviews = interviews.map((interview) => {
            const result = resultByInterview.get(String(interview._id));
            const questions = result?.questions || [];
            const answeredQuestions = questions.filter(
                (question) => typeof question.answer === "string" && question.answer.trim()
            );
            const missedQuestions = questions.length - answeredQuestions.length;
            const scoredQuestions = answeredQuestions.filter(
                (question) => typeof question.score === "number"
            );
            const correctQuestions = answeredQuestions.filter(
                (question) => typeof question.score === "number" && question.score >= 70
            ).length;
            const averageScore = scoredQuestions.length
                ? Math.round(
                    scoredQuestions.reduce((total, question) => total + question.score, 0)
                    / scoredQuestions.length
                )
                : result?.overallScore || 0;

            return {
                ...interview.toObject(),
                resultSummary: {
                    totalQuestions: questions.length,
                    answeredQuestions: answeredQuestions.length,
                    correctQuestions,
                    missedQuestions,
                    score: averageScore,
                    questionAnswers: questions.map((question, index) => ({
                        questionNumber: index + 1,
                        question: question.question,
                        answer: question.answer || "",
                        score: typeof question.score === "number" ? question.score : null,
                        aiFeedback: question.aiFeedback || "",
                        idealAnswer: question.idealAnswer || "",
                        options: question.options || []
                    })),
                    suggestions: result?.suggestions || [],
                    strengths: result?.strengths || [],
                    weaknesses: result?.weaknesses || [],
                    overallFeedback: result?.overallFeedback || ""
                }
            };
        });

        res.status(200).json({
            total: interviews.length,
            interviews: enrichedInterviews
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// SAVE USER ANSWER
const saveAnswer = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId;

        const { questionId, answer } = req.body;

        if (!questionId || typeof answer !== "string") {
            return res.status(400).json({
                message: "Question ID and answer are required"
            });
        }

        const interview = await Interview.findOne({
            _id: req.params.id,
            userId,
            status: "In Progress"
        });

        if (!interview) {
            return res.status(404).json({
                message: "Active interview not found"
            });
        }

        const result = await InterviewResult.findOne({
            interviewId: interview._id,
            userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Interview result not found"
            });
        }

        const question = result.questions.id(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        question.answer = answer;

        try {
            const evaluation = await evaluateInterviewAnswer({
                question: question.question,
                answer,
                roleName: interview.roleName,
                experienceLevel: interview.experienceLevel,
                language: interview.language
            });
            question.score = evaluation.score;
            question.aiFeedback = evaluation.aiFeedback;
            question.idealAnswer = evaluation.idealAnswer;
        } catch (evaluationError) {
            console.error("Answer evaluation failed:", evaluationError.message);
            question.score = 0;
            question.aiFeedback = "Evaluation could not be completed automatically.";
        }

        await result.save();

        res.status(200).json({
            message: "Answer saved successfully",
            question
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// // GENERATE NEXT QUESTION
// const nextQuestion = async (req, res) => {
//     try {
//         const userId = req.user?.id || req.user?._id || req.userId;

//         const interview = await Interview.findOne({
//             _id: req.params.id,
//             userId,
//             status: "In Progress"
//         });

//         if (!interview) {
//             return res.status(404).json({
//                 message: "Active interview not found"
//             });
//         }

//         const result = await InterviewResult.findOne({
//             interviewId: interview._id,
//             userId
//         });

//         if (!result) {
//             return res.status(404).json({
//                 message: "Interview result not found"
//             });
//         }

//         if (result.questions.length >= interview.totalQuestions) {
//             return res.status(400).json({
//                 message: "All interview questions are completed"
//             });
//         }

//         // AI service will be connected in the next step.
//         return res.status(501).json({
//             message: "AI question generation is not connected yet"
//         });

//     } catch (error) {
//         res.status(500).json({
//             message: "Server error",
//             error: error.message
//         });
//     }
// };

// GENERATE NEXT QUESTION
const nextQuestion = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId;

        const interview = await Interview.findOne({
            _id: req.params.id,
            userId,
            status: "In Progress"
        });

        if (!interview) {
            return res.status(404).json({
                message: "Active interview not found"
            });
        }

        const result = await InterviewResult.findOne({
            interviewId: interview._id,
            userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Interview result not found"
            });
        }

        if (result.questions.length >= interview.totalQuestions) {
            return res.status(400).json({
                message: "All interview questions are completed"
            });
        }

        // Get previously asked questions
        const previousQuestions = result.questions.map(
            (item) => item.question
        );

        // Generate question using Gemini
        const questionText = await generateInterviewQuestion({
            roleName: interview.roleName,
            experienceLevel: interview.experienceLevel,
            difficulty: interview.difficulty,
            interviewType: interview.interviewType,
            language: interview.language,
            previousQuestions
        });

        // Save question in MongoDB
        result.questions.push({
            question: questionText.question,
            options: questionText.options || []
        });

        await result.save();

        // Get newly saved question
        const savedQuestion =
            result.questions[result.questions.length - 1];

        return res.status(200).json({
            success: true,
            message: "Question generated successfully",
            questionId: savedQuestion._id,
            question: savedQuestion.question,
            options: savedQuestion.options || [],
            questionNumber: result.questions.length,
            totalQuestions: interview.totalQuestions
        });

    } catch (error) {
        console.error("Next Question Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate next question",
            error: error.message
        });
    }
};


// END INTERVIEW
const endInterview = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId;

        const interview = await Interview.findOne({
            _id: req.params.id,
            userId,
            status: "In Progress"
        });

        if (!interview) {
            return res.status(404).json({
                message: "Active interview not found"
            });
        }

        interview.status = "Completed";
        interview.completedAt = new Date();

        await interview.save();

        const result = await InterviewResult.findOne({
            interviewId: interview._id,
            userId
        });

        if (result) {
            result.completedAt = new Date();

            const answeredQuestions = result.questions.filter(
                (question) => typeof question.answer === "string" && question.answer.trim()
            );
            const scoredQuestions = answeredQuestions.filter(
                (question) => typeof question.score === "number"
            );

            if (scoredQuestions.length) {
                result.overallScore = Math.round(
                    scoredQuestions.reduce((total, question) => total + question.score, 0)
                    / scoredQuestions.length
                );
            }

            const lowScoreFeedback = answeredQuestions
                .filter((question) => question.score < 70)
                .map((question) => question.aiFeedback)
                .filter(Boolean);

            result.weaknesses = lowScoreFeedback.slice(0, 5);
            result.strengths = answeredQuestions
                .filter((question) => question.score >= 70)
                .slice(0, 5)
                .map((question) => "Clear and relevant answer for: " + question.question);
            result.suggestions = lowScoreFeedback.length
                ? lowScoreFeedback.slice(0, 5)
                : [interview.language === "Hindi"
                    ? "उत्तरों में अधिक उदाहरण और स्पष्ट संरचना जोड़ें।"
                    : "Add more specific examples and clear structure to your answers."];
            result.overallFeedback = lowScoreFeedback.length
                ? "Review the feedback for low-scoring answers and practice similar questions."
                : "Good interview performance. Practice to improve speed and depth.";

            await result.save();
        }

        res.status(200).json({
            message: "Interview completed successfully",
            interview
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// CANCEL INTERVIEW
const cancelInterview = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id || req.userId;

        const interview = await Interview.findOne({
            _id: req.params.id,
            userId,
            status: "In Progress"
        });

        if (!interview) {
            return res.status(404).json({
                message: "Active interview not found"
            });
        }

        interview.status = "Cancelled";
        interview.completedAt = new Date();

        await interview.save();

        res.status(200).json({
            message: "Interview cancelled successfully",
            interview
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


module.exports = {
    startInterview,
    getInterviewById,
    getUserInterviews,
    saveAnswer,
    nextQuestion,
    endInterview,
    cancelInterview,
    createVoiceInterviewToken,
    generateInterviewQuestion
};
