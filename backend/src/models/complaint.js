import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landlord', required: true },
  tenantName: { type: String, required: true },
  category: { type: String, enum: ['Noise', 'Sanitation', 'Security', 'Other'], default: 'Other' },
  details: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Complaint', complaintSchema);