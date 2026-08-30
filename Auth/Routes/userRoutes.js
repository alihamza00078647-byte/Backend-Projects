import {Router} from "express";
import {getMe, login, logout, logoutAll, refreshToken, register} from "../Controller/userController.js";



const userRouter = Router();

/**
 * POST /api/auth/register
 */
userRouter.post('/register', register);


/**
 * POST /api/auth/login
 */
userRouter.post('/login', login);



/**
 * GET /api/auth/get-me
 */
userRouter.get('/get-me', getMe);


/**
 * GET /api/auth/refresh-token
 */
userRouter.get('/refresh-token', refreshToken);

/**
 * GET /api/auth/logout
 */
userRouter.get('/logout', logout);

/**
 * GET /api/auth/logout-all
 */
userRouter.get('/logout-all', logoutAll);


export default userRouter;
