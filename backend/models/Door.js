const mongoose = require("mongoose");
const { Schema } = mongoose;

const doorSchema = new mongoose.Schema({
    location: { type: String, required: true },
    doorCode: { type: String, required: true, unique: true },
    roomName: { type: String, required: true },
    qrData: { type: String, required: true },  // QR code data (location-doorCode-roomName)
    qrImage: { type: String}, // Base64 string for the QR image
    status: {type: String, default:'Active'},
    doorType: { type: String, enum: ['Door', 'Gate'], default: 'Door' }, // Type of the door (Door or Gate)
    approvedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }] ,
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    admin: { type: Schema.Types.ObjectId, ref: 'AdminUser', required: true }
}, { timestamps: true });

const Door = mongoose.model('Door', doorSchema); 

module.exports = Door;