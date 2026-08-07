import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landlord', required: true },
  buildingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, enum: ['Maintenance', 'Utility', 'Tax', 'Other'], default: 'Other' },
  date: { type: Date, default: Date.now }
});

export default mongoose.model('Expense', expenseSchema);