import { useState } from 'react';
import { X, Trash2, Loader2 } from 'lucide-react';
import { useSupabaseStyleReferences } from '../hooks/useSupabaseStyleReferences';
import type { StyleReference } from '../types/dashboard';
import { toast } from 'sonner';

interface StyleReferenceEditModalProps {
  styleReference: StyleReference;
  onClose: () => void;
}

export function StyleReferenceEditModal({ styleReference, onClose }: StyleReferenceEditModalProps) {
  const { updateStyleReference, deleteStyleReference } = useSupabaseStyleReferences();
  const [name, setName] = useState(styleReference.name);
  const [description, setDescription] = useState(styleReference.description || '');
  const [tags, setTags] = useState<string[]>(styleReference.tags);
  const [tagInput, setTagInput] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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

  const handleUpdate = async () => {
    if (!name.trim()) {
      toast.error('Please provide a name');
      return;
    }

    setIsUpdating(true);

    try {
      await updateStyleReference(styleReference.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        tags,
      });
      onClose();
    } catch (error) {
      console.error('Update failed:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await deleteStyleReference(styleReference.id);
      onClose();
    } catch (error) {
      console.error('Delete failed:', error);
      setIsDeleting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isUpdating && !isDeleting) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-8 py-6 flex-shrink-0">
          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal">
              Edit Style Reference
            </h2>
            <p className="mt-1 text-sm text-black/60">
              Update details or delete this style reference
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isUpdating || isDeleting}
            className="flex h-10 w-10 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-8 flex-1">
          <div className="space-y-6">
            {/* Image Preview */}
            <div>
              <label className="block text-sm font-medium text-charcoal mb-3">
                Style Reference Image
              </label>
              <div className="relative rounded-2xl border-2 border-black/10 overflow-hidden">
                <img
                  src={styleReference.imageUrl}
                  alt={styleReference.name}
                  className="w-full h-64 object-contain bg-black/5"
                />
              </div>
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
                disabled={isUpdating || isDeleting}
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
                disabled={isUpdating || isDeleting}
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
                  disabled={isUpdating || isDeleting}
                  className="flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20 disabled:opacity-50"
                />
                <button
                  onClick={handleAddTag}
                  disabled={!tagInput.trim() || isUpdating || isDeleting}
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
                        disabled={isUpdating || isDeleting}
                        className="hover:text-amber-700 disabled:opacity-50"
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
        <div className="flex items-center justify-between border-t border-black/10 px-8 py-6 flex-shrink-0">
          {/* Delete Button on Left */}
          <div>
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isUpdating || isDeleting}
                className="flex items-center gap-2 rounded-full text-sm font-semibold text-red-600 transition-all hover:text-red-700 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Confirm
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="rounded-full bg-black/5 px-4 py-2 text-sm font-semibold text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Save/Cancel on Right */}
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              disabled={isUpdating || isDeleting}
              className="rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              disabled={!name.trim() || isUpdating || isDeleting}
              className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

