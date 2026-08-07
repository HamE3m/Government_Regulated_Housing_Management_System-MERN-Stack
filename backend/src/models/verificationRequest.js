import mongoose from 'mongoose';

const verificationSchema = new mongoose.Schema({
  buildingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landlord', required: true },
  documents: [{ type: String, required: true }],
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  remarks: { type: String, default: '' },
  submittedAt: { type: Date, default: Date.now }
});

export default mongoose.model('VerificationRequest', verificationSchema);