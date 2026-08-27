import { configDotenv } from "dotenv";
configDotenv();


if (!process.env.MONGO_URI) {
    throw new Error("MONGOURI is Not in ENV file");
}

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is Not in ENV file");
}

const config = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET
}


export default config;