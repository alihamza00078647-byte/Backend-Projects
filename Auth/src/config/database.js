import mongoose from "mongoose";
import config from "./config.js";


async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected To DB");
    } catch (error) {
        throw new Error("DB Not Connected", error);
    }
}

export default connectDB;