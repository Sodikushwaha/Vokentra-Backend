
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    saveInterviewAnswer,
    completeInterviewResult,
    getInterviewResult,
    getUserInterviewResults,
    deleteInterviewResult
} = require("../controllers/InterviewResultController");


// Save Interview Answer
router.put(
    "/save-answer/:resultId/:questionId",
    authMiddleware,
    saveInterviewAnswer
);


// Complete Interview
router.put(
    "/complete/:resultId",
    authMiddleware,
    completeInterviewResult
);


// Get Single Interview Result
router.get(
    "/:resultId",
    authMiddleware,
    getInterviewResult
);


// Get All User Interview Results
router.get(
    "/",
    authMiddleware,
    getUserInterviewResults
);


// Delete Interview Result
router.delete(
    "/:resultId",
    authMiddleware,
    deleteInterviewResult
);


module.exports = router;
