import mongoose from 'mongoose';

const leaseSchema = new mongoose.Schema({
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landlord', required: true },
  tenantName: { type: String, required: true },
  docType: { type: String, enum: ['Lease Agreement', 'Tenant NID', 'Utility Bill'], default: 'Lease Agreement' },
  fileUrl: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
});

export default mongoose.model('LeaseDocument', leaseSchema);