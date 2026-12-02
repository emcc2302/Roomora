import axios from "axios";

/**
 * Upload an image file to Cloudinary and return its secure URL.
 */
export const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "roomora");
  formData.append("cloud_name", "dhlzu8xun");

  const res = await axios.post(
    "https://api.cloudinary.com/v1_1/dhlzu8xun/image/upload",
    formData
  );

  return res.data.secure_url;
};
