import React from "react";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { assets, facilityIcons, roomCommonData } from "../assets/assets";
import StarRating from "../components/StarRating";
import { useAppContext } from "../context/AppContext";
import { buildImageSrcSet, optimizeImageUrl } from "../utils/optimizeImageUrl";
import toast from "react-hot-toast";
const RoomDetails = () => {
  const { id } = useParams();
  const {rooms,getToken,axios,navigate}= useAppContext();
  const [room, setRoom] = useState(null);
  const [mainImage, setMainImage] = useState(null);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guests, setGuests] = useState(1);

  const [ isAvailable, setIsAvailable ] = useState(false);

// Function to check availability of the room
const checkAvailability = async () => {
  try {

    if (new Date(checkInDate) >= new Date(checkOutDate)) {
      toast.error("Check-Out date must be greater than Check-In date");
      return;
    }

    const { data } = await axios.post(
      "/api/booking/check-availability",
      {
        room: id,
        checkInDate,
        checkOutDate,
      },
      {
        headers: {
          Authorization: `Bearer ${await getToken()}`,
        },
      }
    );

    if (data.success) {

      setIsAvailable(data.isAvailable);

      toast[data.isAvailable ? "success" : "error"](
        data.isAvailable
          ? "Room is available for selected dates"
          : "Room not available"
      );

    } else {
      toast.error(data.message);
    }

  } catch (error) {
    toast.error(error.message || "Error checking availability");
  }
};

//onsubmit handler for booking the room and check avilability
const onSubmitHandler = async (e) => {
  try{
    e.preventDefault();
    if (!isAvailable) {
      return checkAvailability();
    }
    else{
      const { data } = await axios.post(
        `/api/booking/book`,
        {
          room: id,
          checkInDate: checkInDate,
          checkOutDate: checkOutDate,
          guests: guests,
          paymentMethod: "Pay At Hotel",
        },
        {
          headers: {
            Authorization: `Bearer ${await getToken()}`,
          },
        },
      );
        if (data.success) {
          toast.success(data.message || "Room booked successfully");
          navigate('/my-bookings');
          scrollTo(0, 0);
        }
        else{
          toast.error(data.message);
        }

      
    }
  } catch (error) {
    toast.error(error.message);
  }
}

  useEffect(() => {
    // Fetch room details using the id and set it to state
    const room = rooms.find((room) => room._id === id);
    room && setRoom(room);
    room && setMainImage(room.images[0]);
  }, [rooms]);

  return (
    room && (
      <div className="py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32">
        {/* Room Details */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2">
          <h1 className="text-3xl md:text-4xl font-playfair">
            {room?.hotel?.name}
            <span className="font-inter text-sm">({room.roomType})</span>
          </h1>
          <p className="text-xs font-inter py-1.5 px-3 text-white bg-orange-500 rounded-full">
            20% OFF
          </p>
        </div>

        {/* Room Rating */}
        <div className="flex items-center mt-2 gap-1">
          <StarRating />
          <p className="ml-2">200+ reviews</p>
        </div>

        {/* Room Address */}
        <div>
          <img src={assets.locationIcon} alt="location-icon" />
         <span>{room?.hotel?.address}</span>
        </div>

        {/* Room Images */}
        <div className="flex flex-col lg:flex-row gap-4 mt-6">
          <div className="lg:w-1/2 w-full">
            <img
              src={optimizeImageUrl(mainImage || room?.images?.[0] || room?.hotel?.image, 1200)}
              srcSet={buildImageSrcSet(mainImage || room?.images?.[0] || room?.hotel?.image, [600, 1200])}
              sizes="(max-width: 1024px) 100vw, 50vw"
              alt="room-main-image"
              width={800}
              height={500}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full aspect-[16/10] rounded-xl shadow-lg object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:w-1/2 w-full">
            {room.images.length > 1 &&
              room.images.map((img, index) => (
                <img
                  onClick={() => setMainImage(img)}
                  key={index}
                  src={optimizeImageUrl(img, 600)}
                  srcSet={buildImageSrcSet(img, [400, 600])}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  alt={`room-image-${index}`}
                  width={400}
                  height={250}
                  loading="lazy"
                  decoding="async"
                  className={`w-full aspect-[16/10] rounded-xl shadow-md object-cover cursor-pointer ${mainImage === img && "outline-3 outline-orange-500"}`}
                />
              ))}
          </div>
        </div>

        {/* Room Highlights */}
        <div className="flex flex-col md:flex-row md:justify-between mt-10">
          <div className="flex flex-col">
            <h1 className="text-3xl font-playfair md:text-4xl">
              Experience Luxury Like Never Before
            </h1>

            <div className="flex flex-wrap item-center gap-2 px-3 py-2 rounded-lg bg-gray-100 mt-4">
              {room?.amenities?.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100"
                >
                  <img
                    src={facilityIcons[item]}
                    alt={item}
                    className="w-5 h-5"
                  />
                  <p className="text-xs">{item}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Room Price */}
          <div>
            <p className="text-2xl font-medium ">${room.pricePerNight}/night</p>
          </div>
        </div>

        {/* Check in Check out */}

        <div>
          <form onSubmit={onSubmitHandler} className="flex flex-col md:flex-row items-start md:items-center justify-between bg-white shadow-[0px_0px_20px_rgba(0,0,0,0.15)] p-6 rounded-xl mx-auto mt-16 max-w-6xl">
            <div className="flex flex-col flex-wrap md:flex-row items-start md:items-center gap-4 md:gap-10 text-gray-500">
              <div className="flex flex-col">
                <label htmlFor="checkInDate" className="font-medium">
                  Check-In
                </label>
                <input onChange={(e) => setCheckInDate(e.target.value)} min={new Date().toISOString().split("T")[0]} type="date" id="checkInDate" placeholder="Check-In" className="w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none" required
                />
              </div>
              <div className="w-px h-15 bg-gray-300/70 max-md:hidden"></div>
              <div className="flex flex-col">
                <label htmlFor="checkOutDate" className="font-medium">
                  Check-Out
                </label>
                <input onChange={(e) => setCheckOutDate(e.target.value)} min={checkInDate} disabled={!checkInDate} 
                  type="date"
                  id="checkOutDate"
                  placeholder="Check-Out"
                  className="w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none"
                  required
                />
              </div>

              <div className="w-px h-15 bg-gray-300/70 max-md:hidden"></div>

              <div className="flex flex-col">
                <label htmlFor="guests" className="font-medium">
                  Guests
                </label>
                <input onChange={(e) => setGuests(e.target.value)} value={guests}
                  type="number"
                  id="guests"
                  placeholder="1"
                  className="max-w-20 rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-primary hover:bg-primary-dull active:scale-95 transition-all text-white rounded-md max-md:w-full max-md:mt-6 md:px-25 py-3 md:py-4 text-base cursor-pointer"
            >
              {isAvailable ? "Book Now" : "Check Availability"}
            </button>
          </form>
        </div>

        {/* Common Specifications */}
        <div className="mt-25 space-y-4">
          {roomCommonData.map((spec, index) => (
            <div key={index} className="flex items-start gap-2">
              <img
                src={spec.icon}
                alt={`${spec.title}-icon`}
                className="w-6.5"
              />
              <div>
                <p className="text-base">{spec.title}</p>
                <p className="text-gray-500">{spec.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-3xl border-y border-gray-300 my-15 py-10 text-gray-500">
          <p>
            Guests will be allocated on the ground floor according to
            availability. You get a comfortable Two bedroom apartment has a true
            city feeling. The price quoted is for two guest, at the guest slot
            please mark the number of guests to get the exact price for groups.
            The Guests will be allocated ground floor according to availability.
            You get the comfortable two bedroom apartment that has a true city
            feeling.
          </p>
        </div>

        {/* Hosted by */}
        <div className="flex flex-col items-start gap-4">
          <div className="flex gap-4">
            <img
              src={optimizeImageUrl(room?.hotel?.image || room?.hotel?.owner?.image, 160)}
              alt="Host"
              width={72}
              height={72}
              loading="lazy"
              decoding="async"
              className="h-14 w-14 md:h-18 md:w-18 rounded-full object-cover"
            />
            <div>
              <p className="text-lg md:text-xl">Hosted by {room?.hotel?.name}</p>
              <div className="flex items-center mt-1">
                <StarRating />
                <p className="ml-2">200+ reviews</p>
              </div>
            </div>
          </div>
          <button className="px-6 py-2.5 mt-4 rounded text-white bg-primary hover:bg-primary-dull transition-all cursor-pointer">
            Contact Now
          </button>
        </div>
      </div>
    )
  );
};

export default RoomDetails;
