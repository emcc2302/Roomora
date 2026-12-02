const CLOUDINARY_UPLOAD_SEGMENT = "/image/upload/";

/**
 * Inject Cloudinary on-the-fly format, quality, and width transformations
 * when the URL is hosted on Cloudinary; returns other URLs unchanged.
 */
export const optimizeImageUrl = (url, width = 800) => {
  if (!url || typeof url !== "string") return url;

  if (!url.includes("res.cloudinary.com") || !url.includes(CLOUDINARY_UPLOAD_SEGMENT)) {
    return url;
  }

  const [prefix, rest] = url.split(CLOUDINARY_UPLOAD_SEGMENT);
  if (!rest || rest.startsWith("f_auto")) {
    return url;
  }

  return `${prefix}${CLOUDINARY_UPLOAD_SEGMENT}f_auto,q_auto,w_${width},c_limit/${rest}`;
};

/**
 * Build a responsive srcSet string for Cloudinary-hosted images.
 */
export const buildImageSrcSet = (url, widths = [400, 800]) => {
  if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
    return undefined;
  }

  return widths.map((w) => `${optimizeImageUrl(url, w)} ${w}w`).join(", ");
};
