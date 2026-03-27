/**
 * utils/image-utils.js — 图片处理工具
 */

/**
 * File → 压缩后的 base64 (不含 data: 前缀)
 * @param {File} file
 * @param {number} [maxWidth=1024] - 最大宽度
 * @param {number} [quality=0.8] - JPEG 质量
 * @returns {Promise<string>}
 */
export function compressToBase64(file, maxWidth = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve(dataUrl.split(",")[1]); // 去掉 data:image/jpeg;base64, 前缀
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("图片加载失败"));
    };

    img.src = objectUrl;
  });
}

/**
 * File → 缩略图 Data URL (用于预览)
 * @param {File} file
 * @param {number} [maxSize=200]
 * @returns {Promise<string>} 完整 data URL
 */
export function createThumbnail(file, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      if (width > height) {
        if (width > maxSize) { height = Math.round(height * maxSize / width); width = maxSize; }
      } else {
        if (height > maxSize) { width = Math.round(width * maxSize / height); height = maxSize; }
      }

      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };

    img.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("缩略图失败")); };
    img.src = objectUrl;
  });
}

/**
 * 验证文件是否为图片
 */
export function isImageFile(file) {
  return file.type.startsWith("image/");
}

/**
 * 格式化文件大小
 */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
