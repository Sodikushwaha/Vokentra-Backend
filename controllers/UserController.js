const User = require("../models/User");
const Department = require("../models/Department");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
// USER REGISTRATION
const registerUser = async (req, res) => {
    try {
        const { name, email, password, preferredLanguage, experience, profileImage } = req.body;
        if (!name || typeof email !== "string" || !email.trim() || !password || !preferredLanguage || !experience) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const normalizedProfileImage =
            typeof profileImage === "string" &&
            /^data:image\/(jpeg|png|webp);base64,/i.test(profileImage)
                ? profileImage
                : "";

        const newUser = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            preferredLanguage,
            experience,
            profileImage: normalizedProfileImage
        });
        await newUser.save();
        res.status(201).json({
            message: "Registration successful",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                profileImage: newUser.profileImage,
                preferredLanguage: newUser.preferredLanguage,
                preferredDepartment: newUser.preferredDepartment,
                experience: newUser.experience,
                createdAt: newUser.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    };
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profileImage: user.profileImage,
                preferredLanguage: user.preferredLanguage,
                preferredDepartment: user.preferredDepartment,
                experience: user.experience,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const { preferredLanguage, preferredDepartment } = req.body;
        const updates = {};

        if (preferredLanguage !== undefined) {
            if (!["English", "Hindi"].includes(preferredLanguage)) {
                return res.status(400).json({ message: "Invalid interview language" });
            }
            updates.preferredLanguage = preferredLanguage;
        }

        if (preferredDepartment !== undefined) {
            if (preferredDepartment === "" || preferredDepartment === null) {
                updates.preferredDepartment = null;
            } else {
                if (!mongoose.isValidObjectId(preferredDepartment)) {
                    return res.status(400).json({ message: "Invalid department ID" });
                }

                const department = await Department.findOne({
                    _id: preferredDepartment,
                    isActive: true
                });
                if (!department) {
                    return res.status(404).json({ message: "Department not found or inactive" });
                }

                updates.preferredDepartment = department._id;
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No profile preferences were provided" });
        }

        const user = await User.findByIdAndUpdate(req.userId, updates, {
            new: true,
            runValidators: true
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "Profile preferences updated",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profileImage: user.profileImage,
                preferredLanguage: user.preferredLanguage,
                preferredDepartment: user.preferredDepartment,
                experience: user.experience,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

module.exports = { registerUser, loginUser, updateUserProfile };