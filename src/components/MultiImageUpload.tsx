import React, { useState, useRef } from 'react';
import { X, Loader2, Plus } from 'lucide-react';
import { uploadToCloudinary } from '../lib/cloudinary';
import { useToast } from '../contexts/useToast';

interface MultiImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
  className?: string;
}

export default function MultiImageUpload({
  value,
  onChange,
  label,
  className = '',
}: MultiImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(async (file) => {
        if (!file.type.startsWith('image/')) {
          throw new Error('Please upload image files only');
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error('File size must be less than 5MB');
        }
        return await uploadToCloudinary(file);
      });

      const urls = await Promise.all(uploadPromises);
      onChange([...value, ...urls]);
      showToast(`${urls.length} image(s) uploaded successfully`);
    } catch (error: unknown) {
      console.error('Upload error:', error);
      const message = error instanceof Error ? error.message : 'Failed to upload images';
      showToast(message, 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index: number) => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {label && (
        <label className="block text-[10px] font-bold text-blue-900/40 uppercase tracking-[0.2em] mb-2 ml-1">
          {label}
        </label>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {value.map((url, index) => (
          <div 
            key={index} 
            className="relative group aspect-square rounded-3xl overflow-hidden ios-glass border border-white/50 premium-shadow"
          >
            <img 
              src={url} 
              alt={`Product ${index + 1}`} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="p-3 rounded-2xl bg-red-500/80 backdrop-blur-md text-white hover:bg-red-500 transition-all active:scale-95 shadow-lg"
                title="Remove Image"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className={`aspect-square rounded-3xl border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-white transition-all flex flex-col items-center justify-center group active:scale-95 ${
            uploading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {uploading ? (
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-slate-400 group-hover:text-blue-500 uppercase tracking-widest">
                Add Photo
              </span>
            </>
          )}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
