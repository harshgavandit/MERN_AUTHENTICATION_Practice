import jwt from "jsonwebtoken";
import { redisClient } from "../index.js";
import { generateCsrfToken, revokeCsrfToken } from "./csrfMiddleware.js";
import crypto from "crypto";

export const generateToken = async (id,res) => {

  const sessionId = crypto.randomBytes(16).toString("hex"); // Generate a unique session ID

  const accessToken = jwt.sign({ id , sessionId}, process.env.JWT_SECRET, { expiresIn: "15m" 

  });

  const refreshToken = jwt.sign({ id , sessionId}, process.env.REFRESH_SECRET, { expiresIn: "20m" });



  const refreshTokenKey = `refreshToken:${id}`;
  const activeSessionKey = `activeSession:${id}`;
  const sessionDataKey = `session:${sessionId}`;

  const existingSessionId = await redisClient.get(activeSessionKey);

  if (existingSessionId) {
    await redisClient.del(`session:${existingSessionId}`);
    await redisClient.del(refreshTokenKey); // Invalidate existing refresh token
    // Invalidate existing session
  }

  const sessionData = {
    userId : id ,
    sessionId : sessionId,
    createdAt : new Date().toISOString(),
    lastActivity : new Date().toISOString(),

  }

 await redisClient.set(refreshTokenKey, id, { EX: 7 * 24 * 60 * 60 }); // Store refresh token in Redis with expiration
  await redisClient.set(activeSessionKey, sessionId, { EX: 7 * 24 * 60 * 60 }); // Store active session ID in Redis with expiration
  await redisClient.set(sessionDataKey, JSON.stringify(sessionData), { EX: 7 * 24 * 60 * 60 }); // Store session data in Redis with expiration

  await redisClient.setEx(activeSessionKey, 7 * 24 * 60 * 60 , sessionId); // Store refresh token in Redis with expiration

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: true, // Set secure flag in production
    sameSite: "none",
    maxAge: 15 * 24 * 60 * 60 * 1000, // 1 day
    });
    // Set the refresh token as an HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true, // Set secure flag in production
    sameSite: "none",
    maxAge: 15 * 24 * 60 * 60 * 1000, // 7 days
  });

  const csrfToken = await generateCsrfToken(id,res);

    return { accessToken, refreshToken, csrfToken , sessionId };

};

export const verifyRefreshToken = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const refreshTokenKey = `refreshToken:${decoded.id}`;
    const storedUserId = await redisClient.get(refreshTokenKey);
    if(refreshTokenKey !== refreshToken){
      return null; // Refresh token does not match the stored token
    }
    const activeSessionId = await redisClient.get(`activeSession:${decoded.id}`);
    if (activeSessionId !== decoded.sessionId) {
      return null; // Session ID does not match the active session
    }
    const sessionData = await redisClient.get(`session:${decoded.sessionId}`);
    if (!sessionData) {
      return null; // Session data not found
    }
    const parsedSessionData = JSON.parse(sessionData);
    parsedSessionData.lastActivity = new Date().toISOString(); // Update last activity timestamp
    await redisClient.set(`session:${decoded.sessionId}`, JSON.stringify(parsedSessionData), { EX: 7 * 24 * 60 * 60 });
    return decoded; // Return decoded token data
  } catch (err) {
    return null; // Invalid refresh token
  }
};

export const invalidateRefreshToken = async (userId) => {
  const activeSessionId = await redisClient.get(`activeSession:${userId}`);
  if (activeSessionId) {
    await redisClient.del(`session:${activeSessionId}`); // Invalidate session data
    await redisClient.del(`activeSession:${userId}`); // Remove active session reference
  }
  const refreshTokenKey = `refreshToken:${userId}`;
  await redisClient.del(refreshTokenKey); 
  await revokeCsrfToken(userId);
  await redisClient.del(`activeSession:${userId}`);

  // Remove refresh token from Redis
};

export const isSessionActive = async (userId , sessionId) => {
  const activeSessionId = await redisClient.get(`activeSession:${userId}`);
  console.log(`Active session ID for user ${userId}: ${activeSessionId}, Current session ID: ${sessionId}`);
  return activeSessionId === sessionId;
};
