import mongoose from "mongoose";

export const connectDB =async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MONGODB Connection ${conn.connection.host}`);
    }
    catch(error) {
        console.log("Error in MONGODB",error.message);
    }
}
