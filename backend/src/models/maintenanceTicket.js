import mongoose from 'mongoose';

const maintenanceSchema = new mongoose.Schema({
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landlord', required: true },
  buildingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Building' },
  tenantName: { type: String, required: true },
  unitNo: { type: String, required: true },
  issue: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('MaintenanceTicket', maintenanceSchema);