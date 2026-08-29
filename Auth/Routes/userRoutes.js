import {Router} from "express";
import {getMe, refreshToken, register} from "../Controller/userController.js";



const userRouter = Router();

/**
 * POST /api/auth/register
 */
userRouter.post('/register', register);

/**
 * POST /api/auth/get-me
 */
userRouter.get('/get-me', getMe);


/**
 * POST /api/auth/refresh-token
 */
userRouter.get('/refresh-token', refreshToken);

export default userRouter;
