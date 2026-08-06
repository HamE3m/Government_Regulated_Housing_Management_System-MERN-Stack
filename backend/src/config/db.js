import mongoose from 'mongoose';

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected successfully");
    } 
    catch (error) {
        console.log("Error connecting to MongoDB:", error);
        process.exit(1); // Exit the process with failure
    }

}

//mongodb+srv://alnahid9835_db_user:Utpcvxd48CYsFcbu@cluster0.7pflqf6.mongodb.net/?appName=Cluster0