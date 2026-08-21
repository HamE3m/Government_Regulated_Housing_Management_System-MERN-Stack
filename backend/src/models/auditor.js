import mongoose from 'mongoose';

const auditorSchema = new mongoose.Schema(
    {
        first_name: {
            type: String,
            required: true
        },
        last_name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true
        },
        password: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        },
        profilePicture: {
            type: String,
            required: false
        },
        nid: {
            type: String,
            required: true,
            unique: true
        }
    }
);

const Auditor = mongoose.model('Auditor', auditorSchema);
export default Auditor;