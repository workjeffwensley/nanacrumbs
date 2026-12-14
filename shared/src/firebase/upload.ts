import { isFirebaseConfigured, getFirebaseStorage } from "./client";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { fileToDataUrl } from "../utils";

const MAX_BYTES = 5 * 1024 * 1024;

async function compressImage(file: File): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  if (!file.type.startsWith("image/")) return dataUrl;

  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    image.onerror = () => resolve(dataUrl);
    image.src = dataUrl;
  });
}

export async function uploadReceipt(
  file: File,
  opts: { orderId: string; uid: string },
): Promise<{ url: string; name: string }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please upload a photo or screenshot of your receipt (JPG, PNG or WEBP).");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("That file is larger than 5 MB. Please upload a smaller screenshot.");
  }

  if (isFirebaseConfigured) {
    const storage = getFirebaseStorage();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `receipts/${opts.uid}/${opts.orderId}-${Date.now()}.${ext}`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file, { contentType: file.type });
    const url = await getDownloadURL(storageRef);
    return { url, name: file.name };
  }

  // Demo mode: compress and keep the receipt in the browser.
  const url = await compressImage(file);
  return { url, name: file.name };
}
