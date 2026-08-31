import mongoose from "mongoose";



const optSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is Required"],
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "User is Required"]
    },
    optHash: {
        type: String,
        required: [true, "Opt Hash is Required"],
    }
}, {timestamps: true});


const OTPModel = mongoose.model("otp", optSchema);
export default OTPModel;
