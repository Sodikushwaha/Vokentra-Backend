
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    departmentName: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    departmentDescription: {
      type: String,
      required: true,
      trim: true
    },

    roles: [
      {
        roleName: {
          type: String,
          required: true,
          trim: true
        },

        isActive: {
          type: Boolean,
          default: true
        }
      }
    ],

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Department = mongoose.model("Department", departmentSchema);

module.exports = Department;
