import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
    hotel: {
        type: String,  
        ref: 'Hotel',
        required: true
    },
    hotelName: {
        type: String,
        default: ""
    },
    city: {
        type: String,
        default: ""
    },
    address: {
        type: String,
        default: ""
    },
    roomType: {
        type: String,
        required: true
    },
    pricePerNight: {
        type: Number,
        required: true
    },
   
    amenities : {
        type: Array,
        required: true
    },
    images : [{

        type: String,
        required: true
    }],
    isAvailable: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });   

const Room = mongoose.model('Room', roomSchema);

export default Room;
