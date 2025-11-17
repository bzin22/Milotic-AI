import { useState } from 'react';
import { X, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { useSupabaseStyleReferences } from '../hooks/useSupabaseStyleReferences';
import { toast } from 'sonner';

interface StyleReferenceUploadModalProps {
  onClose: () => void;
  onUploadSuccess?: () => void;
}

export function StyleReferenceUploadModal({ onClose, onUploadSuccess }: StyleReferenceUploadModalProps) {
  const { addStyleReference } = useSupabaseStyleReferences();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    if (!name) {
      setName(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleUpload = async () => {
    if (!selectedFile || !name.trim()) {
      toast.error('Please provide a name and select a file');
      return;
    }

    setIsUploading(true);

    try {
      await addStyleReference(selectedFile, name.trim(), description.trim() || undefined, tags);
      onUploadSuccess?.();
      onClose();
    } catch (error) {
      // Error is already handled by the hook
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isUploading) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-8 py-6 flex-shrink-0">
          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal">
              Upload Style Reference
            </h2>
            <p className="mt-1 text-sm text-black/60">
              Add an example ad image to guide future generations
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="flex h-10 w-10 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-8 flex-1">
          <div className="space-y-6">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-charcoal mb-3">
                Style Reference Image *
              </label>
              
              {!previewUrl ? (
                <div
                  onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                  onDrop={handleDrop}
                  className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-all ${
                    isDragging
                      ? 'border-amber bg-amber/5'
                      : 'border-black/20 bg-black/[0.02] hover:border-amber/50 hover:bg-amber/[0.02]'
                  }`}
                >
                  <ImageIcon className="h-16 w-16 text-black/20 mb-4" />
                  <p className="text-sm font-medium text-charcoal mb-1">
                    Drag and drop your image here
                  </p>
                  <p className="text-xs text-black/60 mb-4">
                    or click to browse (JPG, PNG, WEBP - max 10MB)
                  </p>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileInput}
                      className="hidden"
                      disabled={isUploading}
                    />
                    <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105">
                      <Upload className="h-4 w-4" />
                      Choose File
                    </span>
                  </label>
                </div>
              ) : (
                <div className="relative rounded-2xl border-2 border-black/10 overflow-hidden">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-64 object-contain bg-black/5"
                  />
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    disabled={isUploading}
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg text-charcoal transition-all hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-charcoal mb-3">
                Name *
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Summer Campaign 2024"
                maxLength={100}
                disabled={isUploading}
                className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20 disabled:opacity-50"
              />
              <p className="mt-2 text-xs text-black/50">
                {name.length}/100 characters
              </p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-charcoal mb-3">
                Description (Optional)
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe this style or when to use it..."
                maxLength={300}
                rows={3}
                disabled={isUploading}
                className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20 resize-none disabled:opacity-50"
              />
              <p className="mt-2 text-xs text-black/50">
                {description.length}/300 characters
              </p>
            </div>

            {/* Tags */}
            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-charcoal mb-3">
                Tags (Optional)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  id="tags"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add a tag and press Enter"
                  disabled={isUploading}
                  className="flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20 disabled:opacity-50"
                />
                <button
                  onClick={handleAddTag}
                  disabled={!tagInput.trim() || isUploading}
                  className="px-6 py-3 rounded-xl bg-black/5 text-charcoal font-medium text-sm hover:bg-black/10 transition-colors disabled:opacity-50"
                >
                  Add
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-amber/10 px-3 py-1 text-xs font-medium text-amber"
                    >
                      {tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        disabled={isUploading}
                        className="hover:text-amber-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-black/10 px-8 py-6 flex-shrink-0">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!selectedFile || !name.trim() || isUploading}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload Style Reference
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}





