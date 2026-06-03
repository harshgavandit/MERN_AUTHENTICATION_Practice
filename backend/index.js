import express from 'express';
import dotenv from "dotenv";
import connectDb from './config/db.js';
import cookieParser from 'cookie-parser';
import {createClient} from 'redis';
import userRoutes from './Routes/user.js';
import cors from 'cors';


dotenv.config();

await connectDb();

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

const redisUrl = process.env.REDIS_URL;

if(!redisUrl){
    console.log("missing redis url");
    process.exit(1);
}

export const redisClient = createClient({
    url:redisUrl,
});

redisClient.connect().then(()=>{
    console.log("Connected to Redis");
}).catch((err)=>{
    console.error("Failed to connect to Redis", err);
    process.exit(1);
});

//middlewares

app.use(express.json());
app.use(cookieParser());

// better error message when client sends invalid JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload. Ensure Content-Type is application/json and the body is valid JSON.",
    });
  }
  next(err);
});



//using Routes

app.use("/api/v1", userRoutes);


const PORT = process.env.PORT || 5000;

app.listen(PORT , ()=>{
    console.log(`Server is running on port ${PORT}`);
})