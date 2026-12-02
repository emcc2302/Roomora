// import Room from "../models/Room.js";
// import Hotel from "../models/Hotel.js";
// import { v2 as cloudinary } from "cloudinary";

// // create room
// export const createRoom = async (req, res) => {
//   try {

//     const userId = req.user._id;

//     const { roomType, pricePerNight, amenities } = req.body;

//     const hotel = await Hotel.findOne({ owner: userId });

//     if (!hotel) {
//       return res.json({ success:false, message:"Hotel not found" });
//     }

//     const uploadedImages = req.files.map(async (file)=>{
//       const response = await cloudinary.uploader.upload(file.path);
//       return response.secure_url;
//     });

//     const images = await Promise.all(uploadedImages);

//     const room = await Room.create({
//       hotel: hotel._id,
//       roomType,
//       pricePerNight: +pricePerNight,
//       amenities: JSON.parse(amenities),
//       images
//     });

//     res.json({
//       success:true,
//       message:"Room created successfully",
//       room
//     });

//   } catch(error){
//     console.log("CREATE ROOM ERROR:", error);
//     res.json({ success:false, message:error.message });
//   }
// };


// // get all rooms
// export const getRooms = async (req, res) => {
//   try {

//     const rooms = await Room.find({ isAvailable:true })
//       .populate({
//         path:"hotel",
//         populate:{
//           path:"owner",
//           select:"image"
//         }
//       })
//       .sort({ createdAt:-1 });

//     res.json({ success:true, rooms });

//   } catch(error){
//     console.log("GET ROOMS ERROR:", error);
//     res.json({ success:false, message:error.message });
//   }
// };


// // owner rooms
// export const getOwnerRooms = async (req, res) => {
//   try {

//     const userId = req.user._id;

//     const hotelData = await Hotel.findOne({ owner:userId });

//     if(!hotelData){
//       return res.json({ success:false, message:"Hotel not found" });
//     }

//     const rooms = await Room.find({
//       hotel:hotelData._id
//     }).populate("hotel");

//     res.json({ success:true, rooms });

//   } catch(error){
//     console.log("OWNER ROOMS ERROR:", error);
//     res.json({ success:false, message:error.message });
//   }
// };


// // toggle availability
// export const toggleRoomAvailability = async (req, res) => {
//   try {

//     const { roomId } = req.body;

//     const roomData = await Room.findById(roomId);

//     if(!roomData){
//       return res.json({ success:false, message:"Room not found" });
//     }

//     roomData.isAvailable = !roomData.isAvailable;

//     await roomData.save();

//     res.json({
//       success:true,
//       message:"Room availability toggled successfully",
//       room:roomData
//     });

//   } catch(error){
//     console.log("TOGGLE ROOM ERROR:", error);
//     res.json({ success:false, message:error.message });
//   }
// };


import Room from "../models/Room.js";
import Hotel from "../models/Hotel.js";

// Resolve effective hotel display fields per room so editing one room does not overwrite others
const withResolvedHotel = (room) => {
  if (!room?.hotel) return room;
  return {
    ...room,
    hotel: {
      ...room.hotel,
      name: room.hotelName || room.hotel.name,
      city: room.city || room.hotel.city,
      address: room.address || room.hotel.address,
    },
  };
};

// ---------------- CREATE ROOM ----------------
export const createRoom = async (req, res) => {
  try {
    const userId = req.user._id;

    const { roomType, pricePerNight, amenities, images, hotelName, city, address } = req.body;

    const hotel = await Hotel.findOne({ owner: userId });

    if (!hotel) {
      return res.json({ success: false, message: "Hotel not found" });
    }

    const room = await Room.create({
      hotel: hotel._id,
      hotelName: hotelName?.trim() || "",
      city: city?.trim() || "",
      address: address?.trim() || "",
      roomType,
      pricePerNight: Number(pricePerNight),
      amenities: amenities || [],
      images: images || [],
    });

    res.json({
      success: true,
      message: "Room created successfully",
      room,
    });

  } catch (error) {
    console.log("CREATE ROOM ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};


// ---------------- GET ALL ROOMS ----------------
export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isAvailable: true })
      .populate({
        path: "hotel",
        populate: {
          path: "owner",
          select: "image",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, rooms: rooms.map(withResolvedHotel) });
  } catch (error) {
    console.log("GET ROOMS ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};


// ---------------- OWNER ROOMS ----------------
export const getOwnerRooms = async (req, res) => {
  try {
    const userId = req.user._id;

    const hotelData = await Hotel.findOne({ owner: userId }).lean();

    if (!hotelData) {
      return res.json({ success: false, message: "Hotel not found" });
    }

    const rooms = await Room.find({
      hotel: hotelData._id,
    })
      .populate("hotel")
      .lean();

    res.json({ success: true, hotel: hotelData, rooms: rooms.map(withResolvedHotel) });
  } catch (error) {
    console.log("OWNER ROOMS ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};


// ---------------- HELPER: VERIFY ROOM OWNERSHIP ----------------
const getOwnedRoom = async (userId, roomId) => {
  const hotel = await Hotel.findOne({ owner: userId });
  if (!hotel) {
    return { error: "Hotel not found" };
  }

  const room = await Room.findById(roomId);
  if (!room) {
    return { error: "Room not found" };
  }

  if (room.hotel.toString() !== hotel._id.toString()) {
    return { error: "Unauthorized" };
  }

  return { room };
};

// ---------------- TOGGLE ROOM AVAILABILITY ----------------
export const toggleRoomAvailability = async (req, res) => {
  try {
    const { roomId } = req.body;
    const { room: roomData, error } = await getOwnedRoom(req.user._id, roomId);

    if (error) {
      return res.json({ success: false, message: error });
    }

    roomData.isAvailable = !roomData.isAvailable;

    await roomData.save();

    res.json({
      success: true,
      message: "Room availability toggled successfully",
      room: roomData,
    });
  } catch (error) {
    console.log("TOGGLE ROOM ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};

// ---------------- UPDATE ROOM ----------------
export const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const { roomType, pricePerNight, amenities, images, hotelName, city, address } = req.body;

    const { room, error } = await getOwnedRoom(req.user._id, id);
    if (error) {
      return res.json({ success: false, message: error });
    }

    if (roomType) room.roomType = roomType;
    if (pricePerNight !== undefined && pricePerNight !== "") {
      room.pricePerNight = Number(pricePerNight);
    }
    if (Array.isArray(amenities)) room.amenities = amenities;
    if (Array.isArray(images) && images.length > 0) room.images = images;
    if (typeof hotelName === "string") room.hotelName = hotelName.trim();
    if (typeof city === "string") room.city = city.trim();
    if (typeof address === "string") room.address = address.trim();

    await room.save();

    res.json({
      success: true,
      message: "Room updated successfully",
      room,
    });
  } catch (error) {
    console.log("UPDATE ROOM ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};

// ---------------- DELETE ROOM ----------------
export const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const { room, error } = await getOwnedRoom(req.user._id, id);

    if (error) {
      return res.json({ success: false, message: error });
    }

    await Room.findByIdAndDelete(room._id);

    res.json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    console.log("DELETE ROOM ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};