
// const mongoose = require("mongoose");

// const connectDB = async () => {
//     const mongoURI =
//         process.env.MONGO_URI || "mongodb://127.0.0.1:27017/vokentra";

//     await mongoose.connect(mongoURI, {
//         serverSelectionTimeoutMS: 5000,
//     });

//     console.log("MongoDB Connected Successfully!");
// };

// module.exports = connectDB;


const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoURI =
        process.env.MONGO_URI || "mongodb://127.0.0.1:27017/vokentra";

    // check ke liye (password print nahi hoga)
    console.log("URI:", mongoURI.replace(/(\/\/[^:]+:).*@/, "$1****@"));
    const pass = mongoURI.match(/\/\/[^:]+:(.*)@/)?.[1] || "";
    console.log("Password me <, >, quote, space ya @:", /[<>"'\s@]/.test(pass));

    await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 5000,
    });

    console.log("MongoDB Connected Successfully!");
};

module.exports = connectDB;