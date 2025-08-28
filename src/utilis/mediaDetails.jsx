// Function to get the duration of audio/video
export async function getMediaDuration(file, type) {
  return new Promise((resolve) => {
    const element = document.createElement(type);
    element.src = URL.createObjectURL(file);
    element.onloadedmetadata = () => {
      resolve(element.duration);
      URL.revokeObjectURL(element.src);
    };
    element.onerror = () => {
      resolve(null);
    };
  });
}

export async function getImageDimensions(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => {
      resolve({ width: null, height: null });
    };
  });
}

export async function getVideoDetails(file) {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      resolve({
        duration: video.duration,
        dimensions: {
          width: video.videoWidth,
          height: video.videoHeight,
        },
      });
      URL.revokeObjectURL(video.src);
    };

    video.onerror = () => {
      resolve({
        duration: null,
        dimensions: { width: null, height: null },
      }); // Handle error
    };
  });
}

export const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result); // DataURL
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

