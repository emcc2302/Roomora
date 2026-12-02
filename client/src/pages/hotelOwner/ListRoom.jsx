import React, { useState, useEffect } from "react";
import Title from "../../components/Title";
import { assets, cities } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import { uploadToCloudinary } from "../../utils/uploadToCloudinary";
import { optimizeImageUrl } from "../../utils/optimizeImageUrl";
import toast from "react-hot-toast";

const AMENITY_OPTIONS = [
  "Free Wifi",
  "Free Breakfast",
  "Room Service",
  "Pool Access",
  "Mountain View",
];

const ROOM_TYPES = ["Single Bed", "Double Bed", "Suite", "Deluxe", "Family Room"];

const ListRoom = () => {
  const [rooms, setRooms] = useState([]);
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingHotelInline, setEditingHotelInline] = useState(false);
  const [hotelForm, setHotelForm] = useState({
    name: "",
    city: "",
    address: "",
    contact: "",
    image: "",
  });
  const [savingHotel, setSavingHotel] = useState(false);

  const { axios, getToken, user, currency, fetchRooms: fetchPublicRooms } =
    useAppContext();

  const [editingRoom, setEditingRoom] = useState(null);
  const [editForm, setEditForm] = useState({
    roomType: "",
    pricePerNight: 0,
    amenities: [],
    imageSlots: [null, null, null, null],
    hotelName: "",
    hotelCity: "",
    hotelAddress: "",
  });
  const [saving, setSaving] = useState(false);

  const syncHotelState = (hotelData) => {
    if (!hotelData) return;
    setHotel(hotelData);
    setHotelForm({
      name: hotelData.name || "",
      city: hotelData.city || "",
      address: hotelData.address || "",
      contact: hotelData.contact || "",
      image: hotelData.image || "",
    });
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const { data } = await axios.get("/api/rooms/owner", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        setRooms(data.rooms || []);
        const resolvedHotel = data.hotel || data.rooms?.[0]?.hotel || null;
        if (resolvedHotel) {
          syncHotelState(resolvedHotel);
        } else {
          const hotelRes = await axios.get("/api/hotels/owner", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (hotelRes.data.success && hotelRes.data.hotel) {
            syncHotelState(hotelRes.data.hotel);
          }
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveHotelInline = async (e) => {
    e.preventDefault();
    setSavingHotel(true);
    try {
      const token = await getToken();
      const { data } = await axios.put("/api/hotels/owner", hotelForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        toast.success(data.message || "Hotel updated successfully");
        syncHotelState(data.hotel);
        setEditingHotelInline(false);
        await fetchRooms();
        await fetchPublicRooms();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingHotel(false);
    }
  };

  const toggleAvailability = async (roomId) => {
    try {
      const { data } = await axios.post(
        `/api/rooms/toggle-availability/`,
        { roomId },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );
      if (data.success) {
        toast.success(data.message);
        await fetchRooms();
        await fetchPublicRooms();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const openEditModal = (room) => {
    const slots = [0, 1, 2, 3].map((idx) => room.images?.[idx] || null);
    const activeHotel = room.hotel || hotel || {};
    setEditingRoom(room);
    setEditForm({
      roomType: room.roomType || "",
      pricePerNight: room.pricePerNight ?? 0,
      amenities: room.amenities || [],
      imageSlots: slots,
      hotelName: activeHotel.name || "",
      hotelCity: activeHotel.city || "",
      hotelAddress: activeHotel.address || "",
    });
  };

  const handleToggleAmenity = (amenity) => {
    setEditForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSlotFileChange = (index, file) => {
    if (!file) return;
    setEditForm((prev) => {
      const next = [...prev.imageSlots];
      next[index] = file;
      return { ...prev, imageSlots: next };
    });
  };

  const handleSlotRemove = (index) => {
    setEditForm((prev) => {
      const next = [...prev.imageSlots];
      next[index] = null;
      return { ...prev, imageSlots: next };
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingRoom) return;

    const nonEmptySlots = editForm.imageSlots.filter(Boolean);
    if (
      !editForm.roomType.trim() ||
      !editForm.pricePerNight ||
      nonEmptySlots.length === 0 ||
      !editForm.hotelName.trim() ||
      !editForm.hotelCity.trim() ||
      !editForm.hotelAddress.trim()
    ) {
      toast.error("Hotel name, location, room name, price, and at least one image are required");
      return;
    }

    setSaving(true);
    try {
      const token = await getToken();
      const resolvedImages = await Promise.all(
        nonEmptySlots.map((slot) =>
          typeof slot === "string" ? slot : uploadToCloudinary(slot)
        )
      );

      const hotelChanged =
        editForm.hotelName.trim() !== (hotel?.name || "") ||
        editForm.hotelCity.trim() !== (hotel?.city || "") ||
        editForm.hotelAddress.trim() !== (hotel?.address || "");

      const requests = [
        axios.put(
          `/api/rooms/${editingRoom._id}`,
          {
            roomType: editForm.roomType.trim(),
            pricePerNight: Number(editForm.pricePerNight),
            amenities: editForm.amenities,
            images: resolvedImages,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        ),
      ];

      if (hotelChanged && hotel) {
        requests.push(
          axios.put(
            "/api/hotels/owner",
            {
              name: editForm.hotelName.trim(),
              city: editForm.hotelCity.trim(),
              address: editForm.hotelAddress.trim(),
              contact: hotel.contact || "",
              image: hotel.image || "",
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          )
        );
      }

      const [roomRes, hotelRes] = await Promise.all(requests);

      if (roomRes.data.success && (!hotelRes || hotelRes.data.success)) {
        toast.success("Updated successfully");
        if (hotelRes?.data?.hotel) {
          syncHotelState(hotelRes.data.hotel);
        }
        setEditingRoom(null);
        await fetchRooms();
        await fetchPublicRooms();
      } else {
        toast.error(roomRes.data.message || hotelRes?.data?.message || "Update failed");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      const { data } = await axios.delete(`/api/rooms/${roomId}`, {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      if (data.success) {
        toast.success(data.message || "Room deleted successfully");
        await fetchRooms();
        await fetchPublicRooms();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRooms();
    }
  }, [user]);

  return (
    <div className="w-full max-w-5xl">
      <Title
        align="left"
        font="outfit"
        title="List of Rooms"
        subTitle="View and edit your hotel name, location, room names, images, and prices."
      />

      {/* Hotel Name & Location Summary / Quick Editor */}
      {hotel && (
        <div className="mt-6 p-4 border border-gray-300 rounded-lg bg-gray-50">
          {!editingHotelInline ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Listed Hotel & Location
                </p>
                <p className="text-lg font-semibold text-gray-800">{hotel.name}</p>
                <p className="text-sm text-gray-600">
                  {hotel.city} — {hotel.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingHotelInline(true)}
                className="px-4 py-2 text-sm rounded bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              >
                Edit Hotel Name & Location
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveHotelInline} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Hotel Name</label>
                <input
                  type="text"
                  required
                  value={hotelForm.name}
                  onChange={(e) =>
                    setHotelForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-1.5 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Destination (City)</label>
                <input
                  type="text"
                  list="listroom-city-options"
                  required
                  value={hotelForm.city}
                  onChange={(e) =>
                    setHotelForm((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-1.5 bg-white text-sm"
                />
                <datalist id="listroom-city-options">
                  {cities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Location / Address</label>
                <input
                  type="text"
                  required
                  value={hotelForm.address}
                  onChange={(e) =>
                    setHotelForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-1.5 bg-white text-sm"
                />
              </div>
              <div className="sm:col-span-3 flex justify-end gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    syncHotelState(hotel);
                    setEditingHotelInline(false);
                  }}
                  className="px-3 py-1.5 text-sm rounded border border-gray-300 bg-white text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingHotel}
                  className="px-4 py-1.5 text-sm rounded bg-blue-600 hover:bg-blue-700 text-white cursor-pointer disabled:opacity-60"
                >
                  {savingHotel ? "Saving..." : "Save Hotel"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <p className="text-gray-700 mt-6">
        {loading ? "Loading rooms..." : `Total Rooms: ${rooms.length}`}
      </p>

      <div className="w-full text-left border border-gray-300 rounded-lg max-h-96 overflow-y-auto mt-3">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr className="border-b border-gray-300">
              <th className="py-3 px-4 text-gray-800 font-medium">Image</th>
              <th className="py-3 px-4 text-gray-800 font-medium">Hotel & Location</th>
              <th className="py-3 px-4 text-gray-800 font-medium">Room Name</th>
              <th className="py-3 px-4 text-gray-800 font-medium max-md:hidden">
                Facility
              </th>
              <th className="py-3 px-4 text-gray-800 font-medium">
                Price/night
              </th>
              <th className="py-3 px-4 text-gray-800 font-medium text-center">
                Available
              </th>
              <th className="py-3 px-4 text-gray-800 font-medium text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-gray-500">
                  Loading rooms...
                </td>
              </tr>
            ) : rooms.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-gray-500">
                  No rooms added yet.
                </td>
              </tr>
            ) : (
              rooms.map((item) => (
                <tr key={item._id}>
                  <td className="py-3 px-4 border-t border-gray-300">
                    {item.images?.[0] && (
                      <img
                        src={optimizeImageUrl(item.images[0], 200)}
                        alt={item.roomType}
                        width={56}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        className="w-14 h-10 object-cover rounded"
                      />
                    )}
                  </td>
                  <td className="py-3 px-4 text-gray-700 border-t border-gray-300">
                    <p className="font-medium text-gray-800">
                      {item.hotel?.name || hotel?.name || "-"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.hotel?.city || hotel?.city}
                      {(item.hotel?.address || hotel?.address)
                        ? ` • ${item.hotel?.address || hotel?.address}`
                        : ""}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-gray-700 border-t border-gray-300">
                    {item.roomType}
                  </td>

                  <td className="py-3 px-4 text-gray-700 border-t border-gray-300 max-md:hidden">
                    {item.amenities?.join(", ")}
                  </td>

                  <td className="py-3 px-4 text-gray-700 border-t border-gray-300">
                    {currency}
                    {item.pricePerNight ?? 0}
                  </td>

                  <td className="py-3 px-4 border-t border-gray-300 text-sm text-center cursor-pointer">
                    <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                      <input
                        onChange={() => toggleAvailability(item._id)}
                        type="checkbox"
                        className="sr-only peer"
                        checked={item.isAvailable}
                      />
                      <div className="w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-200"></div>
                      <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                    </label>
                  </td>

                  <td className="py-3 px-4 border-t border-gray-300 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="px-3 py-1 text-xs rounded bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoom(item._id)}
                        className="px-3 py-1 text-xs rounded bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingRoom && (
        <div
          onClick={() => setEditingRoom(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-xl w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Edit Hotel & Room
              </h2>
              <img
                src={assets.closeIcon}
                alt="close"
                className="h-4 cursor-pointer"
                onClick={() => setEditingRoom(null)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-800 mb-1 text-sm">
                  Hotel Name
                </label>
                <input
                  type="text"
                  value={editForm.hotelName}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, hotelName: e.target.value }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-800 mb-1 text-sm">
                  Destination (City)
                </label>
                <input
                  type="text"
                  list="edit-modal-city-options"
                  value={editForm.hotelCity}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, hotelCity: e.target.value }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-2 text-sm"
                  required
                />
                <datalist id="edit-modal-city-options">
                  {cities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-gray-800 mb-1 text-sm">
                  Location / Address
                </label>
                <input
                  type="text"
                  value={editForm.hotelAddress}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      hotelAddress: e.target.value,
                    }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <p className="text-gray-800 mb-2 text-sm">Room Images</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {editForm.imageSlots.map((slot, index) => {
                const src =
                  typeof slot === "string"
                    ? optimizeImageUrl(slot, 300)
                    : slot
                    ? URL.createObjectURL(slot)
                    : assets.uploadArea;

                return (
                  <div key={index} className="relative">
                    <label
                      htmlFor={`editRoomImage${index}`}
                      className="w-full h-20 border border-gray-300 rounded flex items-center justify-center cursor-pointer overflow-hidden"
                    >
                      <img
                        src={src}
                        alt={`room-${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <input
                        id={`editRoomImage${index}`}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) =>
                          handleSlotFileChange(index, e.target.files?.[0])
                        }
                      />
                    </label>
                    {slot && (
                      <button
                        type="button"
                        onClick={() => handleSlotRemove(index)}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center cursor-pointer"
                        title="Remove image"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-800 mb-1 text-sm">
                  Room Name / Type
                </label>
                <input
                  type="text"
                  list="edit-room-type-options"
                  value={editForm.roomType}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, roomType: e.target.value }))
                  }
                  placeholder="Enter room name or select type"
                  className="border border-gray-300 rounded w-full px-3 py-2 text-sm"
                  required
                />
                <datalist id="edit-room-type-options">
                  {ROOM_TYPES.map((type) => (
                    <option key={type} value={type} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-gray-800 mb-1 text-sm">
                  Price / night
                </label>
                <input
                  type="number"
                  min={1}
                  value={editForm.pricePerNight}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      pricePerNight: e.target.value,
                    }))
                  }
                  className="border border-gray-300 rounded w-full px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <p className="text-gray-800 mb-2 text-sm">Amenities</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {AMENITY_OPTIONS.map((amenity) => (
                <label
                  key={amenity}
                  className="flex items-center gap-2 border px-3 py-1.5 rounded text-sm cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={editForm.amenities.includes(amenity)}
                    onChange={() => handleToggleAmenity(amenity)}
                  />
                  {amenity}
                </label>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingRoom(null)}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ListRoom;
