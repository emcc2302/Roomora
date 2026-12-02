import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getOwnerHotel, registerHotel, updateHotel } from "../controllers/hotelController.js";
const HotelRouter = express.Router();

HotelRouter.post('/', protect, registerHotel);
HotelRouter.get('/owner', protect, getOwnerHotel);
HotelRouter.put('/owner', protect, updateHotel);

export default HotelRouter;