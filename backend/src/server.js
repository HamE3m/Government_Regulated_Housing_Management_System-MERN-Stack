import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']); //MondgoDB Atlas DNS resolution issue fix
import express from 'express';
import cors from 'cors';
import noteRoutes from './routes/noteRoutes.js';
import auditorRoutes from './routes/auditorRoutes.js';
import buildingRoutes from './routes/buildingRoutes.js';
import apartmentRoutes from './routes/apartmentRoutes.js';
import landlordRoutes from './routes/landlordRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import {connectDB} from './config/db.js';
import dotenv from 'dotenv';

import legalDocumentRoutes from './routes/legalDocumentRoute.js';
import complaintRoutes from './routes/complaintRoute.js';
import reviewRoutes from "./routes/reviewRoute.js";
import paymentRoutes from './routes/paymentRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import descoRoutes from './routes/descoRoutes.js';
import inspectionRoutes from "./routes/inspectionRoutes.js";
import notificationRoutes from './routes/notificationRoutes.js';

dotenv.config();



const app = express();
const PORT = process.env.PORT || 5001

app.use(cors())
app.use(express.json());
app.use("/api/notes", noteRoutes);
app.use("/api/auditors", auditorRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api/apartments", apartmentRoutes);
app.use("/api/landlords", landlordRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/expenses", expenseRoutes);

app.use("/api/documents", legalDocumentRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/payment", paymentRoutes);

app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/desco", descoRoutes);

app.use("/api/inspections", inspectionRoutes);

app.use("/api/notifications", notificationRoutes);
connectDB().then(() => {
    app.listen(PORT, () => {
    console.log("Server is running on port:", PORT);
});
});
