import mongoose from "mongoose";



const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is Required"],
    },
    email: {
        type: String,
        required: [true, "Email is Required"],
        unique: [true, "Email must be Unique"]
    }, 
    password: {
        type: String,
        required: [true, "Email is Required"]
    },
    verified: {
        type: Boolean,
        default: false
    }
});


const userModel = mongoose.model("user", userSchema);
export default userModel;