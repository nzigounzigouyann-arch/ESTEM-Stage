export async function fileToOptimizedDataUrl(
  file: File,
  maxDimension = 1280
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format image non reconnu.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const result = String(reader.result);
          const base64 = result.split(',')[1] || '';
          resolve({ dataUrl: result, base64, mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputMime, 0.86);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: outputMime });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function urlToBase64Image(
  url: string
): Promise<{ base64: string; mimeType: string }> {
  if (url.startsWith('data:')) {
    const [header, data] = url.split(',');
    const mimeMatch = header.match(/data:([^;]+);/);
    return {
      mimeType: mimeMatch?.[1] || 'image/jpeg',
      base64: data || '',
    };
  }
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de charger l'image."));
    reader.onload = () => {
      const result = String(reader.result);
      const base64 = result.split(',')[1] || '';
      resolve({
        mimeType: blob.type || 'image/jpeg',
        base64,
      });
    };
    reader.readAsDataURL(blob);
  });
}
