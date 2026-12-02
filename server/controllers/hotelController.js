import Hotel from "../models/Hotel.js";
import User from "../models/User.js";

export const registerHotel = async (req, res) => {
  try {
    const { name, contact, address, city, image } = req.body;
    const owner = req.user._id; // The user object is attached to the request by the protect middleware

    const hotel = await Hotel.findOne({ owner });

    // Check if user already registered a hotel
    if (hotel) {
      return res.json({
        success: false,
        message: "Hotel Already Registered",
      });
    }

    // Create new hotel
    const createdHotel = await Hotel.create({
      name,
      contact,
      address,
      city,
      image: image || "",
      owner,
    });

    // Update user role to hotelOwner
    await User.findByIdAndUpdate(owner, {
      role: "hotelOwner",
    });

    res.json({
      success: true,
      message: "Hotel Registered Successfully",
      hotel: createdHotel,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOwnerHotel = async (req, res) => {
  try {
    const owner = req.user._id;
    const hotel = await Hotel.findOne({ owner });

    if (!hotel) {
      return res.json({
        success: false,
        message: "Hotel not found",
      });
    }

    res.json({
      success: true,
      hotel,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateHotel = async (req, res) => {
  try {
    const owner = req.user._id;
    const { name, contact, address, city, image } = req.body;

    const hotel = await Hotel.findOne({ owner });

    if (!hotel) {
      return res.json({
        success: false,
        message: "Hotel not found",
      });
    }

    if (!name?.trim() || !city?.trim() || !address?.trim() || !contact?.trim()) {
      return res.json({
        success: false,
        message: "All hotel fields are required",
      });
    }

    hotel.name = name.trim();
    hotel.city = city.trim();
    hotel.address = address.trim();
    hotel.contact = contact.trim();
    if (typeof image === "string") {
      hotel.image = image;
    }

    await hotel.save();

    res.json({
      success: true,
      message: "Hotel updated successfully",
      hotel,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
