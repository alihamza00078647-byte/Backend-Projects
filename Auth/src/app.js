import { configDotenv } from "dotenv";
// .env file ko load aur configure karein
configDotenv();
import morgan from "morgan";
import express from "express";
import userRouter from "../Routes/userRoutes.js";
const app = express();


// Middleware
app.use(express.json());
app.use(morgan("dev"));

// apis
app.use("/api/auth", userRouter);


export default app;