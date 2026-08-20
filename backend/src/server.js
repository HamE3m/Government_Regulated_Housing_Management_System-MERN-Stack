import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']); // MongoDB Atlas DNS resolution issue fix
import express from 'express';
import dotenv from 'dotenv';
<<<<<<< Updated upstream
import cors from 'cors';
import { connectDB } from './config/db.js';
import noteRoutes from './routes/noteRoutes.js';
import landlordRoutes from './routes/landlordRoutes.js';
=======
import legalDocumentRoutes from './routes/legalDocumentRoute.js';
import descoRoutes from './routes/descoRoutes.js';
>>>>>>> Stashed changes

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Required Middleware
app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/notes", noteRoutes);
<<<<<<< Updated upstream
app.use("/api/landlord", landlordRoutes);

app.listen(PORT, () => {
=======
app.use("/api/auditors", auditorRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api/apartments", apartmentRoutes);
app.use("/api/landlords", landlordRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/documents", legalDocumentRoutes);
app.use("/api/desco", descoRoutes);

connectDB().then(() => {
    app.listen(PORT, () => {
>>>>>>> Stashed changes
    console.log("Server is running on port:", PORT);
});