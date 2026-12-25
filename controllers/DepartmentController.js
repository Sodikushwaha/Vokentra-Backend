const Department = require("../models/Department");

// CREATE DEPARTMENT
const createDepartment = async (req, res) => {
    try {
        const { departmentName, departmentDescription, roles } = req.body;
        const existingDepartment = await Department.findOne({ departmentName });
        if (existingDepartment) {
            return res.status(400).json({ message: "Department already exists" });
        }
        const newDepartment = new Department({
            departmentName,
            departmentDescription,
            roles
        });
        await newDepartment.save();
        res.status(201).json({ message: "Department created successfully", department: newDepartment });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// GET ALL DEPARTMENTS
const getAllDepartments = async (req, res) => {
    try {
        const departments = await Department.find();
        res.status(200).json({ departments });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const getDepartmentById = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);
        if (!department) {
            return res.status(404).json({ message: "Department not found" });
        }
        res.status(200).json({ department });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const updateDepartment = async (req, res) => {
    try {
        const { departmentName, departmentDescription, roles, isActive } = req.body;
        const updatedDepartment = await Department.findByIdAndUpdate(
            req.params.id,
            { departmentName, departmentDescription, roles, isActive },
            { new: true, runValidators: true }
        );

        if (!updatedDepartment) {
            return res.status(404).json({ message: "Department not found" });
        }

        res.status(200).json({ message: "Department updated successfully", department: updatedDepartment });

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const deleteDepartment = async (req, res) => {
    try {
        const deletedDepartment = await Department.findByIdAndDelete(req.params.id);

        if (!deletedDepartment) {

            return res.status(404).json({ message: "Department not found" });

        }

        res.status(200).json({ message: "Department deleted successfully" });

    } catch (error) {

        res.status(500).json({ message: "Server error", error: error.message });

    }
};

module.exports = { createDepartment, getAllDepartments, getDepartmentById, updateDepartment, deleteDepartment };