import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../model/userModel.js";
import config from "../src/config/config.js"; // path check kar lena
import sessionModel from "../model/sessionModel.js";
import { sendEmail } from "../services/email.service.js";
import {generateOTP, getOTPHtml} from "../utils/utils.js";
import OTPModel from "../model/otpModel.js";



export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Fill all details" });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "User Already Exists!" });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const User = await userModel.create({ name, email, password: hashedPassword });

        const otp = generateOTP();
        const htmlotp = getOTPHtml(otp);

        const otpHash = await bcrypt.hash(otp, saltRounds);

        await OTPModel.create({
            email,
            user: User._id,
            otpHash,
            // expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
        });

        await sendEmail(email, `Your OTP Code ${otp}`, htmlotp);

        // Session ID pehle se generate kar lo, taake token mein include kar sakein
        // const sessionId = new mongoose.Types.ObjectId();

        // const refreshToken = jwt.sign(
        //     { id: User._id, sessionId },
        //     config.JWT_SECRET,
        //     { expiresIn: "7d" }
        // );

        // const refreshTokenHash = await bcrypt.hash(refreshToken, saltRounds);

        // await sessionModel.create({
        //     _id: sessionId,
        //     user: User._id,
        //     refreshTokenHash,
        //     ip: req.ip,
        //     userAgent: req.headers["user-agent"]
        // });

        // const accessToken = jwt.sign(
        //     { session: sessionId, id: User._id },
        //     config.JWT_SECRET,
        //     { expiresIn: "15m" }
        // );

        // res.cookie("refreshToken", refreshToken, {
        //     httpOnly: true,
        //     secure: true,
        //     sameSite: "strict",
        //     maxAge: 7 * 24 * 60 * 60 * 1000
        // });

        res.status(201).json({
            success: true,
            message: "Registered Successfully",
            // accessToken,
            user: { name, email, verified: User.verified }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


// login
export const login = async (req, res) => {
    
    try {
    
        const {email, password} = req.body;

        if (!email || !password) {
            return res.json({message: "fill all details"});
        }

        const user = await userModel.findOne({email});

        if (!user) {
            return res.json({message: "Register first please!"});
        }

        if (!user.verified) {
            return res.json({message: "Please verify your email first!"});
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.json({message: "Invalid Credentials!"});
        }

        // create a refresh token
        const refreshToken = jwt.sign({id: user._id}, config.JWT_SECRET, {expiresIn: "7d"});

        const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

        // create a session
        const session = await sessionModel.create({
            user: user._id,
            refreshTokenHash,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        });

        const accessToken = jwt.sign({id: user._id, sessionId: session._id}, config.JWT_SECRET, {expiresIn: "15m"});

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({
            message: "Login Successfully",
            user: {
                name: user.name,
                email: user.email
            },
            accessToken
        })

    } catch (error) {
        res.json({message: "Error occurred while logging in", error: error.message});      
    }
}


export const getMe = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const decoded = jwt.verify(token, config.JWT_SECRET);
        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user, message: "Authorized User" });

    } catch (error) {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};

export const refreshToken = async (req, res) => {
    try {
        const incomingToken = req.cookies.refreshToken;

        if (!incomingToken) {
            return res.status(401).json({ message: "Refresh Token Not Found" });
        }

        const decoded = jwt.verify(incomingToken, config.JWT_SECRET);

        // Session ID se directly dhoondo, hash se query mat karo
        const session = await sessionModel.findOne({
            _id: decoded.sessionId,
            revoke: false
        });

        if (!session) {
            return res.status(401).json({ message: "Invalid Refresh Token" });
        }

        // Ab bcrypt.compare se verify karo ke ye wahi token hai jo issue hua tha
        const isValid = await bcrypt.compare(incomingToken, session.refreshTokenHash);
        if (!isValid) {
            return res.status(401).json({ message: "Invalid Refresh Token" });
        }

        const saltRounds = 10;

        const accessToken = jwt.sign(
            { id: decoded.id, session: session._id },
            config.JWT_SECRET,
            { expiresIn: "15m" }
        );

        // Extra security: refresh token bhi rotate karo (naya issue karo)
        const newRefreshToken = jwt.sign(
            { id: decoded.id, sessionId: session._id },
            config.JWT_SECRET,
            { expiresIn: "7d" }
        );

        session.refreshTokenHash = await bcrypt.hash(newRefreshToken, saltRounds);
        await session.save();

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: "Access Token refreshed successfully",
            accessToken
        });

    } catch (error) {
        res.status(401).json({ message: "Invalid or expired refresh token" });
    }
};


export const logout = async (req, res) => {
    try {
        const incomingToken = req.cookies.refreshToken;

        if (!incomingToken) {
            return res.status(400).json({ message: "Token not found!" });
        }

        const decoded = jwt.verify(incomingToken, config.JWT_SECRET);

        const session = await sessionModel.findOne({
            _id: decoded.sessionId,
            revoke: false
        });

        if (!session) {
            return res.status(400).json({ message: "Invalid Token" });
        }

        session.revoke = true;
        await session.save();

        res.clearCookie("refreshToken");

        res.status(200).json({ message: "Logout Successfully" });

    } catch (error) {
        res.status(400).json({ message: "Invalid or expired token" });
    }
};


export const logoutAll = async (req, res) => {
    try {

        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.json({ success: false, message: "Refresh Token Not Found" });
        }

        const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

        await sessionModel.updateMany({
            user: decoded.id,
            revoke: false
        }, {
            $set: { revoke: true }
        });

        res.json({ success: true, message: "Logged out from all devices" });
    } catch (error) {
        res.json({ success: false, message: "Error occurred while logging out" });
    }
}



export const VerifyEmail = async (req, res) => {
    try {
        const { otp, email } = req.body;

        if (!otp || !email) {
            return res.status(400).json({ message: "Fill all details" });
        }

        const otpRecord = await OTPModel.findOne({ email }).sort({ createdAt: -1 });

        if (!otpRecord) {
            return res.status(400).json({ message: "OTP not found or expired, please request a new one" });
        }

        const isOtpValid = await bcrypt.compare(otp, otpRecord.otpHash);   // 'optHash' → 'otpHash' fixed

        if (!isOtpValid) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const user = await userModel.findByIdAndUpdate(
            otpRecord.user,          // ✅ otpRecord se liya, otpHash se nahi
            { verified: true },
            { new: true }             // ✅ updated document milega
        );

        await OTPModel.deleteMany({ email });

        res.status(200).json({
            message: "Email Verified Successfully",
            user: { name: user.name, email: user.email, verified: user.verified }
        });

    } catch (error) {
        res.status(500).json({ message: "Error occurred while verifying email" });
    }
};