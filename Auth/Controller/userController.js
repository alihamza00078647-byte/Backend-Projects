import bcrypt from "bcrypt";
import {JsonWebToken as jwt} from "jsonwebtoken";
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

        // const token = jwt.sign(User._id)

        res.json({success: true, message: "Login Successfully"});
        
    } catch (error) {
        res.json({success: false, message: error.message});
    }
}