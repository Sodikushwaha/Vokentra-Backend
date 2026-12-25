
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    profileImage: {
        type: String,
        default: ""
    },

    experience: {
        type: String,
        enum: ["Fresher", "Experienced"],
        default: "Fresher"
    },

  preferredLanguage : {
    type: String,
    enum: ["English", "Hindi"],
    default: "English"

},

  preferredDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
  },

createdAt: {
    type: Date,
    default: Date.now
},

})

const User = mongoose.model("User", userSchema);

module.exports = User;
