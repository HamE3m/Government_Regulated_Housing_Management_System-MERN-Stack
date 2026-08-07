const mongoose = require('mongoose');

const landlordSchema = new mongoose.Schema(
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
            required: true,
            unique: true
        },
        phone: {
            type: String,
            required: true
        },
        buildings: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Building' // Matches building.js
        }],
        profilePicture: {
            type: String, // FIX: Changed from Image to String for URLs/paths
            required: false
        },
        password: {
            type: String,
            required: true
        }
    }
);

const Landlord = mongoose.model('Landlord', landlordSchema);

module.exports = Landlord; // FIX: Changed from ES module export to CommonJS