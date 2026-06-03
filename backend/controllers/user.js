import TryCatch from "../middlewares/TryCatch.js";
import sanitize from "mongo-sanitize";
import { User } from "../models/User.js";
import { loginUserSchema, registerSchema } from "../config/zod.js";
import {redisClient} from "../index.js";
import bcrypt from 'bcrypt';
import crypto from "crypto";
import sendMail from "../config/sendMail.js";
import { getOtpHtml, getVerifyEmailHtml } from "../config/html.js";
import { generateToken } from "../config/generateToken.js";

export const registerUser = TryCatch(async (req, res) => {
  const sanitizedData = sanitize(req.body);

 const validation = registerSchema.safeParse(sanitizedData);
  if (!validation.success) {
    const issues = validation.error.issues || [];
    const allErrors = issues.map((issue) => ({
      field: issue.path[0],
      message: issue.message || "Invalid input",
      code: issue.code,
    }));

    const firstErrorMessage = allErrors[0]?.message || "Invalid input";

    return res.status(400).json({
      message: firstErrorMessage,
      error: allErrors,
    });
  }
  const { name, email, password } = validation.data;

  const rateLimitKey = `register-rate-limit:${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({ success: false, message: "Too many registration attempts. Please try again later." });
  }

  // Use the new node-redis v4+ option style so the key expires correctly
  await redisClient.set(rateLimitKey, "1", { EX: 60 }); // Set rate limit for 1 minute

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Email already in use" });
  }
  
  const hashPassword = await bcrypt.hash(password, 10);

  const verifyToken = crypto.randomBytes(32).toString("hex");

  const verifyKey = `verify:${verifyToken}`;

  const datatoStore = JSON.stringify({ name, email, password: hashPassword });

  await redisClient.set(verifyKey, datatoStore, { EX: 300 });

  const subject = "verify your email for Account Creation";

  const html = getVerifyEmailHtml({email,token: verifyToken});

  await sendMail({email,subject,html});

  await redisClient.set(rateLimitKey, "true", {EX:60});

  return res.json({
    message: "If your email is valid, a verification link will be sent; it will expire in 5 minutes.",
  });
});


export const verifyUser = TryCatch(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({
      message: "verification token is required.",
    });
  }

  const verifyKey = `verify:${token}`;

  const userDataJson = await redisClient.get(verifyKey);

  if (!userDataJson) {
    return res.status(400).json({
      message: "verification link is expired.",
    });
  }

  await redisClient.del(verifyKey);

  const userData = JSON.parse(userDataJson);

  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    return res.status(400).json({
      message: "user already exists",
    });
  }

  const newUser = await User.create({
    name: userData.name,
    email: userData.email,
    password: userData.password,
  });

  res.status(201).json({
    message:"email verified successfully ! your account has been created",
    user:{_id: newUser._id , name:newUser.name , email:newUser.email},
  })

});


export const loginUser = TryCatch(async (req, res) => {
  const sanitizedData = sanitize(req.body);

 const validation = loginUserSchema.safeParse(sanitizedData);
  if (!validation.success) {
    const issues = validation.error.issues || [];
    const allErrors = issues.map((issue) => ({
      field: issue.path[0],
      message: issue.message || "Invalid input",
      code: issue.code,
    }));

    const firstErrorMessage = allErrors[0]?.message || "Invalid input";

    return res.status(400).json({
      message: firstErrorMessage,
      error: allErrors,
    });
  }
  const { email, password } = validation.data;

  const rateLimitKey = `login-rate-limit:${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({ success: false, message: "Too many login attempts. Please try again later." 
    });
  }

  const user = await User.findOne({ email });
  if (!user) {
    await redisClient.set(rateLimitKey, "1", { EX: 60 }); // Set rate limit for 1 minute
    return res.status(400).json({ success: false, message: "Invalid email or password" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    await redisClient.set(rateLimitKey, "1", { EX: 60 });
    return res.status(400).json({ success: false, message: "Invalid email or password" });
  }


  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const otpKey = `otp:${email}`;
  await redisClient.set(otpKey, otp, { EX: 300 });

  const subject = "Your OTP for Login";
  const html = getOtpHtml({ email, otp });
  await sendMail({ email, subject, html });

  
  await redisClient.set(rateLimitKey, "1", { EX: 60 });
  res.json({
    message: "OTP sent to your email. It will expire in 5 minutes.",
  });

});

export const verifyOtp = TryCatch(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ success: false, message: "Email and OTP are required"

     });
  }

const otpKey = `otp:${email}`;

const storedOtp = await redisClient.get(otpKey);
if (!storedOtp) {
  return res.status(400).json({ success: false, message: "OTP has expired or is invalid" });
}

if (storedOtp !== otp) {
  return res.status(400).json({ success: false, message: "Invalid OTP" 

  });

}
await redisClient.del(otpKey);
let user = await User.findOne({ email });

   const TokenData = await generateToken(user._id,res);
   res.status(200).json({
    success: true,
    message: `Welcome  ${user.name}! You have successfully logged in.`,
    user,
    sessionInfo : { sessionId : TokenData.sessionId,
    loginTime : new Date().toISOString(),
    csrfToken : TokenData.csrfToken,
    }
  });

});

export const myProfile = TryCatch(async (req, res) => {
  const user = req.user;

  const sessionId = req.sessionId;

  const sessionData = await redisClient.get(`session:${sessionId}`);

  if (sessionData) {
    const sessionInfo = JSON.parse(sessionData);
    sessionInfo = {
      sessionId,
      loginTime: sessionInfo.createdAt,
      lastActivity: sessionInfo.lastActivity,
    }
  }
  res.json({
    user, sessionInfo
  });
});

export const refreshToken = TryCatch(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ success: false, message: "No refresh token provided" });
  }
  const decoded = await verifyRefreshToken(refreshToken);
  if (!decoded) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.clearCookie("csrfToken");
    return res.status(401).json({ success: false, message: "Session expired, You have been logged out , Please Login " });
  }
  generateAcessToken(decoded.id, decode.sessionId,res);

  res.status(200).json({
    success: true,
    message: "Access token refreshed successfully",
  });

});

export const logoutUser = TryCatch(async (req, res) => {  
  const userId = req.user._id;
  await invalidateRefreshToken(userId);
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.clearCookie("csrfToken");
  res.json({ success: true, message: "Logged out successfully" });
});

export const refreshCsrfToken = TryCatch(async (req, res) => {
  const userId = req.user._id;
  const newCsrfToken = await refreshCsrfToken(userId,res);
  res.status(200).json({
    success: true,
    message: "CSRF token refreshed successfully",
    csrfToken: newCsrfToken,
  });
});


export const adminController = TryCatch(async (req, res) => {
  res.json({ message: "Welcome to the admin dashboard!" });
}
);