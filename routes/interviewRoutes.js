
const express = require("express");
const router = express.Router();

const {
    startInterview,
    getInterviewById,
    getUserInterviews,
    saveAnswer,
    nextQuestion,
    endInterview,
    cancelInterview,
    createVoiceInterviewToken
} = require("../controllers/interviewController");

// const verifyToken = require("../middleware/authMiddleware");
const { verifyToken } = require("../middleware/authMiddleware");

// router.post("/start", verifyToken, startInterview);
router.post("/start", verifyToken, startInterview);

router.get("/history", verifyToken, getUserInterviews);

router.get("/:id", verifyToken, getInterviewById);

router.put("/:id/answer", verifyToken, saveAnswer);

router.post("/:id/next-question", verifyToken, nextQuestion);

router.put("/:id/end", verifyToken, endInterview);

router.put("/:id/cancel", verifyToken, cancelInterview);
router.post("/:id/voice-token", verifyToken, createVoiceInterviewToken);

module.exports = router;
