import { configDotenv } from "dotenv";
configDotenv();
import morgan from "morgan";
import express from "express";
const app = express();
import cookieParser from "cookie-parser";

// local
import userRouter from "../Routes/userRoutes.js";



// Middleware
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());


// apis
app.use("/api/auth", userRouter);


export default app;