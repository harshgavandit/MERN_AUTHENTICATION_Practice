import express from 'express';
import {adminController, loginUser,logoutUser,registerUser,verifyOtp,verifyUser, myProfile , refreshToken,refreshCsrfToken } from '../controllers/user.js';
import { isAuth , authorizedAdmin } from '../middlewares/isAuth.js';
import { verifyCsrfToken } from '../config/csrfMiddleware.js';



const router = express.Router();


router.post("/register", registerUser);
router.post("/verify/:token",verifyUser);
router.post("/login",loginUser);
router.post("/request-otp", verifyOtp);
router.get("/me", isAuth, myProfile);
router.post("/refresh", refreshToken);
router.post("/logout", isAuth,verifyCsrfToken, logoutUser);
router.post("/refresh-csrf", isAuth,refreshCsrfToken);
router.get("/admin", isAuth, authorizedAdmin, adminController);


export default router ; 