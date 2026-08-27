import {Router} from "express";
import {register} from "../Controller/userController.js";



const userRouter = Router();


userRouter.post('/register', register);


export default userRouter;
