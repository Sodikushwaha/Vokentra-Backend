
const InterviewResult = require("../models/InterviewResult");

// SAVE INTERVIEW ANSWER
const saveInterviewAnswer = async (req, res) => {
    try {
        const { resultId, questionId } = req.params;
        const { answer } = req.body;

        if (!answer || !answer.trim()) {
            return res.status(400).json({
                message: "Answer is required"
            });
        }

        const result = await InterviewResult.findOne({
            _id: resultId,
            userId: req.userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Interview result not found"
            });
        }

        if (result.completedAt) {
            return res.status(400).json({
                message: "Interview is already completed"
            });
        }

        const question = result.questions.id(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        question.answer = answer;

        await result.save();

        res.status(200).json({
            message: "Answer saved successfully",
            result
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// COMPLETE INTERVIEW
const completeInterviewResult = async (req, res) => {
    try {
        const { resultId } = req.params;

        const result = await InterviewResult.findOne({
            _id: resultId,
            userId: req.userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Interview result not found"
            });
        }

        if (result.completedAt) {
            return res.status(400).json({
                message: "Interview already completed"
            });
        }

        const allAnswered = result.questions.every(
            (question) => question.answer && question.answer.trim()
        );

        if (!allAnswered) {
            return res.status(400).json({
                message: "Please answer all interview questions"
            });
        }

        const scoredQuestions = result.questions.filter(
            (question) => typeof question.score === "number"
        );

        if (scoredQuestions.length !== result.questions.length) {
            return res.status(400).json({
                message: "AI evaluation is pending"
            });
        }

        const totalScore = scoredQuestions.reduce(
            (total, question) => total + question.score,
            0
        );

        result.overallScore = Math.round(
            totalScore / scoredQuestions.length
        );

        result.completedAt = new Date();

        await result.save();

        res.status(200).json({
            message: "Interview completed successfully",
            result
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// GET SINGLE INTERVIEW RESULT
const getInterviewResult = async (req, res) => {
    try {
        const { resultId } = req.params;

        const result = await InterviewResult.findOne({
            _id: resultId,
            userId: req.userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Interview result not found"
            });
        }

        res.status(200).json({
            message: "Interview result fetched successfully",
            result
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// GET ALL USER INTERVIEW RESULTS
const getUserInterviewResults = async (req, res) => {
    try {
        const results = await InterviewResult.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Interview history fetched successfully",
            totalResults: results.length,
            results
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// DELETE INTERVIEW RESULT
const deleteInterviewResult = async (req, res) => {
    try {
        const { resultId } = req.params;

        const result = await InterviewResult.findOneAndDelete({
            _id: resultId,
            userId: req.userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Interview result not found"
            });
        }

        res.status(200).json({
            message: "Interview result deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


module.exports = {
    saveInterviewAnswer,
    completeInterviewResult,
    getInterviewResult,
    getUserInterviewResults,
    deleteInterviewResult
};
