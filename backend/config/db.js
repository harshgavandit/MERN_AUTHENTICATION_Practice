import mongoose from "mongoose";

const connectDB = async() => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "MERNAUTHENTICATION",
        });
        console.log("MongoDB connected successfully");
    } catch(error){
        console.log("failed to connect to the server");
    }
};

export default  connectDB 