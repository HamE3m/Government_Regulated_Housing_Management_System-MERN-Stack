import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']); //MondgoDB Atlas DNS resolution issue fix
import express from 'express';
import noteRoutes from './routes/noteRoutes.js';
import auditorRoutes from './routes/auditorRoutes.js';
import {connectDB} from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();



const app = express();
const PORT = process.env.PORT || 5001

app.use(express.json());
app.use("/api/notes", noteRoutes);
app.use("/api/auditors", auditorRoutes);

connectDB().then(() => {
    app.listen(PORT, () => {
    console.log("Server is running on port:", PORT);
});
});
