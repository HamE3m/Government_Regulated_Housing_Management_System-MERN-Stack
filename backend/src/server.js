import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']); // MongoDB Atlas DNS resolution issue fix
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './config/db.js';
import noteRoutes from './routes/noteRoutes.js';
import landlordRoutes from './routes/landlordRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Required Middleware
app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/notes", noteRoutes);
app.use("/api/landlord", landlordRoutes);

app.listen(PORT, () => {
    console.log("Server is running on port:", PORT);
});