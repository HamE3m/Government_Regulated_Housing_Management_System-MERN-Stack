import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
    {
        landlord: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Landlord',
            required: true
        },

        building: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building',
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        reason: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: false
        },

        date: {
            type: Date,
            default: Date.now
        }
    }
);

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;