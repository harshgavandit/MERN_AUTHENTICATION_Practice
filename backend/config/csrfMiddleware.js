import crypto from 'crypto';
import { redisClient } from './redisClient.js';


export const generateCsrfToken = async(userId,res) => {
    const csrfToken = crypto.randomBytes(32).toString('hex');
    const csrfKey = `csrf_${userId}`;


    await redisClient.setEx(csrfKey, csrfToken, 60 * 60); // Token valid for 1 hour

    res.cookie('csrfToken', csrfToken, {
        httpOnly: true, 
        secure: true,
        sameSite: 'none',
        maxAge: 60 * 60 * 1000, 
    });

    return csrfToken;
}

export const verifyCsrfToken = async (req, res,next) => {
    try{
        if(req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS'){
            return next();
        }
        const userId = req.user?._id;

        if(!userId){
            return res.status(401).json({ error: 'Unauthorized' });
        }   

        const clientToken = req.headers['x-csrf-token'] || req.cookies['csrfToken'];
        if(!clientToken){
            return res.status(403).json({ error: 'CSRF token missing' });
        }

        const csrfKey = `csrf_${userId}`;
        const storedToken = await redisClient.get(csrfKey);
        if(!storedToken || storedToken !== clientToken){
            return res.status(403).json({ error: 'Invalid or expired CSRF token' });
        }
        next();

    } catch (error) {
        console.error('Error verifying CSRF token:', error);
        return res.status(403).json({ error: 'Invalid or expired CSRF token'

         });

    }
};

export const revokeCsrfToken = async (userId) => {
    const csrfKey = `csrf_${userId}`;
    await redisClient.del(csrfKey);
};

export const refreshCsrfToken = async (userId,res) => {
    await revokeCsrfToken(userId);
    return await generateCsrfToken(userId,res);
};

