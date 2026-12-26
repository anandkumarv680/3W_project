import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {  // doubt

  try {

    const connection = await mongoose.connect(process.env.MONGO_URI as string);
    console.log(`MongoDB Connected: ${connection.connection.host}`);

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;   // doubt
  }
};
