import mongoose from "mongoose";


const paymentSchema = new mongoose.Schema(
    {
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
    },
    amount: {
        type: Number,
    },
    trxID: {
        type: String,
    },
    paymentID: {
        type: String,
    },
    date: {
        type: String,
    }
    }, 
    { timestamps: true }
)

const paymentModel = mongoose.model('Payment', paymentSchema);
export default paymentModel;