import React, { useRef, useState } from 'react';
import { Upload, Plus, Trash2, Image as ImageIcon, Link as LinkIcon, Star } from 'lucide-react';

async function compressImageFile(file: File, maxDimension = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface SingleImageFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  helperText?: string;
}

export const SingleImageField: React.FC<SingleImageFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
  helperText,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState(value.startsWith('data:') ? '' : value);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
      setUrlInput('');
    } catch {
      setError('Could not process image. Please try a JPG or PNG file.');
    }
    e.target.value = '';
  };

  const handleUrlChange = (val: string) => {
    setUrlInput(val);
    onChange(val.trim());
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
          {label} {required && <span className="text-[#0B8FF3]">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setUrlInput('');
            }}
            className="text-xs font-semibold text-[#E5484D] hover:underline flex items-center gap-1"
          >
            <Trash2 size={12} />
            Remove
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-grow">
          <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="Paste image URL (https://... or /images/...)"
            className="w-full bg-[#080D18] border border-[#25344B] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#086CE8]"
          />
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2.5 rounded-xl bg-[#17243A] hover:bg-[#086CE8] border border-[#25344B] hover:border-[#086CE8] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
        >
          <Upload size={15} />
          <span>Upload Image</span>
        </button>
      </div>

      {helperText && <p className="text-xs text-slate-400">{helperText}</p>}
      {error && <p className="text-xs text-[#E5484D] font-semibold">{error}</p>}

      {value ? (
        <div className="mt-2 rounded-xl border border-[#25344B] bg-[#080D18] overflow-hidden h-44 flex items-center justify-center">
          <img
            src={value}
            alt="Preview"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <div className="mt-2 rounded-xl border border-dashed border-[#25344B] bg-[#080D18]/60 h-24 flex items-center justify-center text-slate-500 text-xs gap-2">
          <ImageIcon size={16} />
          <span>No image selected</span>
        </div>
      )}
    </div>
  );
};

interface MultiImageFieldProps {
  label: string;
  images: string[];
  onChange: (imgs: string[]) => void;
}

export const MultiImageField: React.FC<MultiImageFieldProps> = ({
  label,
  images,
  onChange,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingUrl, setPendingUrl] = useState('');
  const [error, setError] = useState('');

  const addUrl = () => {
    const trimmed = pendingUrl.trim();
    if (!trimmed) return;
    if (images.length >= 12) {
      setError('Maximum 12 images allowed per portfolio.');
      return;
    }
    setError('');
    onChange([...images, trimmed]);
    setPendingUrl('');
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from<File>(e.target.files) : [];
    if (files.length === 0) return;
    setError('');
    try {
      const remaining = Math.max(0, 12 - images.length);
      const selected = files.slice(0, remaining);
      const compressedList = await Promise.all(selected.map((f) => compressImageFile(f)));
      onChange([...images, ...compressedList]);
    } catch {
      setError('Failed to load one or more image files.');
    }
    e.target.value = '';
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const setAsMain = (idx: number) => {
    if (idx <= 0 || idx >= images.length) return;
    const next = [images[idx], ...images.filter((_, i) => i !== idx)];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
          {label} <span className="text-[#0B8FF3]">*</span>
        </label>
        <span className="text-xs font-semibold text-slate-400">
          {images.length} / 12 images
        </span>
      </div>

      <p className="text-xs text-slate-400">
        The <span className="text-[#0B8FF3] font-semibold">Main</span> image appears first on the website. Hover over any other image and click <span className="text-white font-semibold">Set as Main</span> to prioritize it.
      </p>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-grow">
          <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={pendingUrl}
            onChange={(e) => setPendingUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="Paste image URL and click Add"
            className="w-full bg-[#080D18] border border-[#25344B] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#086CE8]"
          />
        </div>
        <button
          type="button"
          onClick={addUrl}
          className="px-4 py-2.5 rounded-xl bg-[#17243A] hover:bg-[#086CE8] border border-[#25344B] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus size={15} />
          <span>Add URL</span>
        </button>

        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFiles}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2.5 rounded-xl bg-[#086CE8] hover:bg-[#0B8FF3] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Upload size={15} />
          <span>Upload Files</span>
        </button>
      </div>

      {error && <p className="text-xs text-[#E5484D] font-semibold">{error}</p>}

      {images.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {images.map((src, idx) => {
            const isMain = idx === 0;
            return (
              <div
                key={`${idx}-${src.slice(0, 24)}`}
                className={`relative group rounded-xl overflow-hidden bg-[#080D18] h-32 transition-all ${
                  isMain
                    ? 'border-2 border-[#086CE8] shadow-[0_0_20px_rgba(8,108,232,0.28)]'
                    : 'border border-[#25344B] hover:border-[#086CE8]/70'
                }`}
              >
                <img
                  src={src}
                  alt={`Portfolio item ${idx + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />

                {isMain ? (
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#086CE8] text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shadow-md">
                    <Star size={10} className="fill-current" />
                    <span>Main</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsMain(idx)}
                    className="absolute inset-x-1.5 bottom-1.5 py-1.5 px-2 rounded-lg bg-[#080D18]/90 hover:bg-[#086CE8] border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-all shadow-lg cursor-pointer"
                  >
                    <Star size={11} />
                    <span>Set as Main</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-[#080D18]/85 hover:bg-[#E5484D] text-white flex items-center justify-center opacity-90 group-hover:opacity-100 transition-colors cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#25344B] bg-[#080D18]/60 h-24 flex items-center justify-center text-slate-500 text-xs gap-2">
          <ImageIcon size={16} />
          <span>Add or upload multiple images for this portfolio showcase</span>
        </div>
      )}
    </div>
  );
};
