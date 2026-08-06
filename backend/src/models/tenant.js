const tenantSchema = new mongoose.Schema(
    {
        first_name: {
            type: String,
            required: true
        },
        last_name: {
            type: String,
            required: true
        },
        password: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        phone: {
            type: String,
            required: true
        },
        building: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building',
            required: true
        },
        apartment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Apartment',
            required: true
        },
        profilePicture: {
            type: Image,
            required: false
        },
        nid: {
            type: Image,
            required: true
        }
    }
);

const Tenant = mongoose.model('Tenant', tenantSchema);

export default Tenant;