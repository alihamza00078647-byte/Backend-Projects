import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../model/userModel.js";
import config from "../src/config/config.js";




export const register = async (req, res) => {
    try {
        const {name, email, password} = req.body;

        if (!name || !email || !password) {
            return res.status(409).json({success: false, message: "fill All details"});
        }

        const user = await userModel.findOne({email});
        console.log(user);

        // 409 means 
        if (user) {
            return res.status(409).json({success: false, message: "User Already Exists!"});
        }   

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);


        // const User = new userModel({
        //     name, email, password: hashedPassword
        // })
        //await User.save();

        const User = await userModel.create({
            name, 
            email, 
            password: hashedPassword
        });

        const accessToken = jwt.sign({
            id: User._id,
        }, config.JWT_SECRET,
        {
            expiresIn: "15m",
        })


        const refreshToken = jwt.sign({
            id: User._id,
        }, config.JWT_SECRET,
        {
            expiresIn: "7d",
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 //7days
        })


        res.status(201).json({
            success: true, 
            message: "Login Successfully", 
            accessToken, 
            user: {name, email}
        });
        
    } catch (error) {
        res.json({success: false, message: error.message});
    }
}


// 
export const getMe = async (req, res) => {
    
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
       return res.status(401).json({message: "Unathorized"});
    }

    const decode = jwt.verify(token, config.JWT_SECRET);
    const user = await userModel.findById(decode.id);

    res.json({user, message: "Authorized User"});
}


// refresh the Access Token
export const refreshToken = async (req, res) => {

    console.log(req.cookies.refreshToken)
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh Token Not Found",
        });
    }

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

    const accessToken = jwt.sign({
        id: decoded.id,
    }, config.JWT_SECRET,
    {
        expiresIn: "15m"
    });

    res.status(201).json({
        message: "Access Token refresh successfully",
        accessToken
    });
}