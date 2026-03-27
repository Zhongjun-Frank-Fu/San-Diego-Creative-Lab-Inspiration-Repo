import React, { useRef, useState, useCallback } from "react";
import { isImageFile, createThumbnail, formatSize } from "../utils/image-utils.js";

const MAX_PHOTOS = 5;

export default function PhotoUploader({ photos, onPhotosChange, disabled }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const addFiles = useCallback(async (files) => {
    const imageFiles = Array.from(files).filter(isImageFile);
    const remaining = MAX_PHOTOS - photos.length;
    const toAdd = imageFiles.slice(0, remaining);

    const newPhotos = await Promise.all(
      toAdd.map(async (file) => ({
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        filename: file.name,
        size: file.size,
        thumbnail: await createThumbnail(file),
      }))
    );

    onPhotosChange([...photos, ...newPhotos]);
  }, [photos, onPhotosChange]);

  const removePhoto = (id) => {
    onPhotosChange(photos.filter(p => p.id !== id));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (!disabled) addFiles(e.dataTransfer.files);
  };

  return (
    <div className="uploader">
      <div className="uploader-label">
        📷 上传 1-5 张照片
        <span className="photo-count">{photos.length} / {MAX_PHOTOS}</span>
      </div>

      {/* 拖拽区 */}
      {photos.length < MAX_PHOTOS && (
        <div
          className={`drop-zone ${dragOver ? "drag-over" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
        >
          <div className="drop-icon">{dragOver ? "📥" : "🖼️"}</div>
          <div className="drop-text">
            {dragOver ? "松开上传" : "拖拽照片到这里，或点击选择"}
          </div>
          <div className="drop-hint">支持 JPG / PNG / WebP，单张最大 10MB</div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => addFiles(e.target.files)}
            disabled={disabled}
          />
        </div>
      )}

      {/* 缩略图条 */}
      {photos.length > 0 && (
        <div className="photo-strip">
          {photos.map((photo, i) => (
            <div key={photo.id} className="photo-thumb">
              <img src={photo.thumbnail} alt={photo.filename} />
              <div className="thumb-number">{i + 1}</div>
              {!disabled && (
                <button className="thumb-remove" onClick={() => removePhoto(photo.id)}>✕</button>
              )}
              <div className="thumb-name">{photo.filename}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
