const apartmentSchema = new mongoose.Schema(
    {
        unit: {
            type: String,
            required: true
        },
        floor: {
            type: Number,
            required: true
        },
        building: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building',
            required: true
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Landlord',
            required: true
        },
        tenant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Tenant'
        },
        bedrooms: {
            type: Number,
            required: true
        },
        bathrooms: {
            type: Number,
            required: true
        },
        squareFeet: {
            type: Number,
            required: true
        },
        rent: {
            type: Number,
            required: true
        },
        isOccupied: {
            type: Boolean,
            default: false
<<<<<<< Updated upstream
=======
        },
        listingStatus: {
            type: String,
            enum: ['not_listed', 'listed', 'rented'],
            default: 'not_listed'
        },
        images: [{
            type: String
        }],
        listingDescription: {
            type: String,
            required: false,
            default: ''
        },
        availableFrom: {
            type: Date,
            required: false,
            default: null
        },
        desco_account: {
            type: String,
            required: false,
            default: ''
>>>>>>> Stashed changes
        }
    },      
)

const Apartment = mongoose.model('Apartment', apartmentSchema);

export default Apartment; 