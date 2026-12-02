import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createRoom, deleteRoom, getOwnerRooms, getRooms, toggleRoomAvailability, updateRoom } from "../controllers/roomController.js";

const roomRouter = express.Router();

roomRouter.post("/", protect, createRoom);

roomRouter.get("/", getRooms);
roomRouter.get("/owner", protect, getOwnerRooms);
roomRouter.post("/toggle-availability", protect, toggleRoomAvailability);
roomRouter.put("/:id", protect, updateRoom);
roomRouter.delete("/:id", protect, deleteRoom);

export default roomRouter;