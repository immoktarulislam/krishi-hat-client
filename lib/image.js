/**
 * Reads an uploaded image file, resizes it on a canvas and returns a compact
 * JPEG data URL that can be stored directly in MongoDB.
 */
export const fileToDataUrl = (file, { maxWidth = 900, maxHeight = 900, quality = 0.82 } = {}) =>
  new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected'));
    if (!file.type?.startsWith('image/')) return reject(new Error('Please select an image file'));
    if (file.size > 5 * 1024 * 1024) return reject(new Error('Image must be 5 MB or smaller'));

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not process this image'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Invalid or corrupted image file'));
    };
    img.src = objectUrl;
  });
