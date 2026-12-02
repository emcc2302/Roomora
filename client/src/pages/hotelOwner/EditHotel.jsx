import React, { useEffect, useState } from "react";
import Title from "../../components/Title";
import { assets, cities } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import { uploadToCloudinary } from "../../utils/uploadToCloudinary";
import toast from "react-hot-toast";

const EditHotel = () => {
  const { axios, getToken, user, fetchRooms } = useAppContext();

  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    contact: "",
    image: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchHotel = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/hotels/owner", {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      if (data.success && data.hotel) {
        setForm({
          name: data.hotel.name || "",
          city: data.hotel.city || "",
          address: data.hotel.address || "",
          contact: data.hotel.contact || "",
          image: data.hotel.image || "",
        });
      } else {
        toast.error(data.message || "Failed to load hotel details");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHotel();
    }
  }, [user]);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = form.image;
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      const { data } = await axios.put(
        "/api/hotels/owner",
        {
          name: form.name,
          city: form.city,
          address: form.address,
          contact: form.contact,
          image: imageUrl,
        },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );

      if (data.success) {
        toast.success(data.message || "Hotel updated successfully");
        setForm((prev) => ({ ...prev, image: imageUrl }));
        setImageFile(null);
        await fetchRooms();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500 p-4">Loading hotel details...</p>;
  }

  const previewUrl = imageFile
    ? URL.createObjectURL(imageFile)
    : form.image || assets.uploadArea;

  return (
    <form onSubmit={onSubmitHandler} className="max-w-xl">
      <Title
        align="left"
        font="outfit"
        title="Hotel Details"
        subTitle="Update your listed hotel name, destination, address, contact information, and cover image."
      />

      <div className="mt-8">
        <p className="text-gray-800 mb-2">Hotel Image</p>
        <div className="flex items-center gap-4">
          <label
            htmlFor="hotelImageInput"
            className="w-36 h-24 border border-gray-300 rounded flex items-center justify-center cursor-pointer overflow-hidden"
          >
            <img
              src={previewUrl}
              alt="Hotel preview"
              className="w-full h-full object-cover"
            />
            <input
              id="hotelImageInput"
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setImageFile(e.target.files[0]);
                }
              }}
            />
          </label>
          {(form.image || imageFile) && (
            <button
              type="button"
              onClick={() => {
                setImageFile(null);
                setForm((prev) => ({ ...prev, image: "" }));
              }}
              className="text-sm text-red-600 hover:underline cursor-pointer"
            >
              Remove Image
            </button>
          )}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="hotelName" className="block text-gray-800">
          Hotel Name
        </label>
        <input
          id="hotelName"
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          className="border border-gray-300 rounded w-full px-3 py-2 mt-1 outline-blue-500"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="hotelCity" className="block text-gray-800">
          Destination (City)
        </label>
        <input
          id="hotelCity"
          list="owner-destination-cities"
          type="text"
          required
          value={form.city}
          onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
          placeholder="Select or type a destination"
          className="border border-gray-300 rounded w-full px-3 py-2 mt-1 outline-blue-500"
        />
        <datalist id="owner-destination-cities">
          {cities.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
      </div>

      <div className="mt-4">
        <label htmlFor="hotelAddress" className="block text-gray-800">
          Address
        </label>
        <input
          id="hotelAddress"
          type="text"
          required
          value={form.address}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, address: e.target.value }))
          }
          className="border border-gray-300 rounded w-full px-3 py-2 mt-1 outline-blue-500"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="hotelContact" className="block text-gray-800">
          Phone Number
        </label>
        <input
          id="hotelContact"
          type="text"
          required
          value={form.contact}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, contact: e.target.value }))
          }
          className="border border-gray-300 rounded w-full px-3 py-2 mt-1 outline-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded mt-6 cursor-pointer disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
};

export default EditHotel;
