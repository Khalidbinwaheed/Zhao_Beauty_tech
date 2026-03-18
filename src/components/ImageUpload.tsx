import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { uploadToCloudinary } from '../lib/cloudinary';
import { useToast } from '../contexts/useToast';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
  aspectRatio?: 'square' | 'video';
}

export default function ImageUpload({
  value,
  onChange,
  label,
  className = '',
  aspectRatio = 'square'
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file', 'error');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be less than 5MB', 'error');
      return;
    }

    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      onChange(url);
      showToast('Image uploaded successfully');
    } catch (error: unknown) {
      console.error('Upload error:', error);
      const message = error instanceof Error ? error.message : 'Failed to upload image';
      showToast(message, 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = () => {
    onChange('');
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-[10px] font-bold text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">
          {label}
        </label>
      )}
      
      <div 
        className={`relative group border-2 border-dashed rounded-[2rem] transition-all duration-500 overflow-hidden
          ${value ? 'border-transparent' : 'border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-white'}
          ${aspectRatio === 'square' ? 'aspect-square' : 'aspect-video'}
        `}
      >
        {value ? (
          <>
            <img 
              src={value} 
              alt="Uploaded" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-2xl bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-all active:scale-95"
                title="Change Image"
              >
                <Upload className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={removeImage}
                className="p-3 rounded-2xl bg-red-500/20 backdrop-blur-md text-white hover:bg-red-500/40 transition-all active:scale-95"
                title="Remove Image"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full h-full flex flex-col items-center justify-center p-6 text-slate-400 hover:text-blue-500 transition-all group/btn"
          >
            {uploading ? (
              <Loader2 className="w-10 h-10 animate-spin mb-3 text-blue-500" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4 group-hover/btn:scale-110 group-hover/btn:shadow-md transition-all">
                <ImageIcon className="w-7 h-7" />
              </div>
            )}
            <p className="text-sm font-bold tracking-tight">
              {uploading ? 'Processing Architecture...' : 'Upload Asset'}
            </p>
            <p className="text-[10px] font-medium opacity-60 mt-1 uppercase tracking-widest">
              JPG, PNG or WEBP up to 5MB
            </p>
          </button>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
