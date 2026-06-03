import jwt from 'jsonwebtoken';
import { redisClient } from '../index.js';


export const isAuth = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;
    if (!token) {
      return res.status(401).json({ message: 'please Login - no Token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res.status(400).json({ message: 'token expired' });
    }

    const sessionActive = await isSessionActive(
      decoded.id,
      decoded.sessionId
    );
    if (!sessionActive) {
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      res.clearCookie('csrfToken');
      return res.status(401).json({ message: 'Session expired, You have been logged in from another device ' });
    }

    const cacheUser = await redisClient.get(`user:${decoded.id}`);
    if (cacheUser) {
      req.user = JSON.parse(cacheUser);
      req.sessionId = decoded.sessionId;
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(400).json({ message: 'no user with this id' });
    }

    await redisClient.set(`user:${decoded.id}`, JSON.stringify(user), 'EX', 3600);

    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: err.message || 'server error' });
  }
};

export const authorizedAdmin = async (req, res, next) => {
  const user = req.user;
  if (user.role !== 'admin') {
    return res.status(401).json({ message: 'Access denied - Admins only' });
  }
  next();
};

