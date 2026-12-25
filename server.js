const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config();
const userRoutes = require("./routes/userRoutes");
const departmentRoutes = require("./routes/DepartmentRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const interviewResultRoutes = require("./routes/interviewResultRoutes");


const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use("/api/interviews", interviewRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/interview-results", interviewResultRoutes);

const PORT = process.env.PORT || 8000;

app.get("/", (req, res) => {
    res.send("Welcome to Vokentra Backend!");
});

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Vokentra server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        process.exitCode = 1;
    }
};

startServer();
