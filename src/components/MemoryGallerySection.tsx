import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { User } from 'firebase/auth';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImagePlus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { OWNER_EMAIL } from '../firebase';
import {
  deleteMemoryPhoto,
  updateMemoryMetadata,
  uploadMemoryPhoto,
} from '../services/universeFirestore';
import type { GalleryConfig, PhotoItem } from '../types';

interface MemoryGallerySectionProps {
  gallery: GalleryConfig;
  isLoading: boolean;
  currentUser: User | null;
  onGalleryUpdated: (next: GalleryConfig) => void;
}

export default function MemoryGallerySection({
  gallery,
  isLoading,
  currentUser,
  onGalleryUpdated,
}: MemoryGallerySectionProps) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<PhotoItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PhotoItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isOwner = Boolean(
    currentUser?.emailVerified && currentUser.email?.trim().toLowerCase() === OWNER_EMAIL
  );

  const canDeletePhoto = (photo: PhotoItem): boolean => {
    if (isOwner) return true;
    if (
      currentUser?.emailVerified &&
      photo.uploadedByUid &&
      photo.uploadedByUid === currentUser.uid
    ) {
      return true;
    }
    return false;
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const resetUploadForm = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setTitle('');
    setCaption('');
    setDateLabel('');
    setErrorMsg(null);
    setUploadOpen(false);
  };

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      setErrorMsg('Please choose a JPG, PNG, or WEBP photo from your gallery.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setErrorMsg('Please choose a photo smaller than 12 MB.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setErrorMsg(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!title) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 60));
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Tap to choose a photo from your device first.');
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    try {
      const saved = await uploadMemoryPhoto({
        file: selectedFile,
        title: title.trim() || 'Sweet Memory',
        caption: caption.trim() || 'A keepsake saved in our little universe.',
        dateLabel: dateLabel.trim() || undefined,
        user: currentUser,
      });
      onGalleryUpdated({
        ...gallery,
        photos: [saved, ...gallery.photos.filter((p) => p.id !== saved.id)],
        updatedAt: new Date().toISOString(),
      });
      resetUploadForm();
      showToast('Memory saved permanently to our polaroid wall. 💜');
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Upload failed. Please check your connection and try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    setErrorMsg(null);
    try {
      if (editingPhoto.storageProvider === 'seed' || !editingPhoto.uploadedByUid) {
        const res = await fetch(`/api/memories/${encodeURIComponent(editingPhoto.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: editTitle.trim(),
            caption: editCaption.trim(),
          }),
        });
        const data = (await res.json()) as { gallery?: GalleryConfig; error?: string };
        if (!res.ok || !data.gallery) {
          throw new Error(data.error || 'Could not update caption.');
        }
        onGalleryUpdated(data.gallery);
      } else {
        await updateMemoryMetadata({
          id: editingPhoto.id,
          title: editTitle.trim(),
          caption: editCaption.trim(),
        });
      }
      setEditingPhoto(null);
      showToast('Caption saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update memory.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      if (deleteTarget.storageProvider === 'seed' || !deleteTarget.uploadedByUid) {
        const res = await fetch(`/api/memories/${encodeURIComponent(deleteTarget.id)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { gallery?: GalleryConfig; error?: string };
        if (!res.ok || !data.gallery) {
          throw new Error(data.error || 'Could not delete memory.');
        }
        onGalleryUpdated(data.gallery);
      } else {
        await deleteMemoryPhoto(deleteTarget);
      }
      setDeleteTarget(null);
      setLightboxIdx(null);
      showToast('Memory removed.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Only the uploader or owner can remove this saved memory.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const activePhoto = lightboxIdx !== null ? gallery.photos[lightboxIdx] : null;
  const rotations = ['-rotate-1', 'rotate-1', '-rotate-[1.5deg]', 'rotate-[1.2deg]'];

  return (
    <section id="memories" className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
        <div className="max-w-2xl">
          <p className="french-accent text-sm sm:text-base">
            Memory Gallery · {gallery.photos.length}{' '}
            {gallery.photos.length === 1 ? 'souvenir' : 'souvenirs'}
          </p>
          <h2
            className="font-display text-moon-glow mt-2 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Nos petits souvenirs.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-purple-100/80 sm:text-base">
            Every quiet laugh, golden afternoon, and soft moment — you’re my favourite little coincidence, kept here forever.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen((prev) => !prev)}
          className="moon-glow-btn inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 whitespace-nowrap"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          <span>{uploadOpen ? 'Close Uploader' : 'Add Photo'}</span>
        </button>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="galaxy-glass mt-6 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-purple-50"
        >
          <Check className="h-4 w-4 text-pink-300" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {errorMsg && !uploadOpen && !editingPhoto && !deleteTarget && (
        <p role="alert" className="mt-4 rounded-xl border border-pink-300/40 bg-pink-500/20 px-4 py-2.5 text-center text-xs text-pink-100">
          {errorMsg}
        </p>
      )}

      {/* Functional Upload Drawer */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.form
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleUploadSubmit}
            className="galaxy-glass mt-8 grid grid-cols-1 gap-6 rounded-3xl p-6 md:grid-cols-12 md:p-8"
          >
            <div className="md:col-span-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFilePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-purple-200/45 bg-white/5 text-purple-100 transition-colors hover:bg-white/10"
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Selected memory preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="px-4 text-center">
                    <ImagePlus className="mx-auto h-8 w-8 text-pink-200" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-white">
                      Choose a photo from your device
                    </p>
                    <p className="mt-1 text-xs text-purple-200/75">
                      JPG, PNG, or WEBP up to 12 MB
                    </p>
                  </div>
                )}
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4 md:col-span-7">
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="mem-title" className="block text-xs font-medium text-purple-100">
                      Memory title
                    </label>
                    <input
                      id="mem-title"
                      type="text"
                      maxLength={80}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Evening coffee laugh"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-purple-200/25 bg-[#120b24]/70 px-3.5 py-2 text-sm text-white placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="mem-date" className="block text-xs font-medium text-purple-100">
                      Date or label
                    </label>
                    <input
                      id="mem-date"
                      type="text"
                      maxLength={40}
                      value={dateLabel}
                      onChange={(e) => setDateLabel(e.target.value)}
                      placeholder="e.g. October 2026"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-purple-200/25 bg-[#120b24]/70 px-3.5 py-2 text-sm text-white placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mem-caption" className="block text-xs font-medium text-purple-100">
                    Romantic caption
                  </label>
                  <textarea
                    id="mem-caption"
                    rows={3}
                    maxLength={180}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Write a sweet caption for this polaroid..."
                    className="mt-1 w-full rounded-xl border border-purple-200/25 bg-[#120b24]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-pink-200">
                    {errorMsg}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={resetUploadForm}
                  className="min-h-[44px] cursor-pointer rounded-full border border-purple-200/25 px-5 py-2 text-xs font-semibold text-purple-100 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="moon-glow-btn min-h-[44px] cursor-pointer rounded-full px-6 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {uploading ? 'Saving permanently...' : 'Save to Gallery'}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Polaroid Grid */}
      {isLoading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="galaxy-glass h-72 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : gallery.photos.length === 0 ? (
        <div className="galaxy-glass mt-10 rounded-3xl p-12 text-center">
          <Heart className="mx-auto h-9 w-9 text-pink-200" aria-hidden="true" />
          <h3 className="font-display mt-3 text-2xl font-semibold text-white">
            Your polaroid wall is waiting
          </h3>
          <p className="mt-2 text-sm text-purple-100/75">
            Tap Add Photo above to hang your very first memory right here.
          </p>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.photos.map((photo, idx) => {
            const rot = rotations[idx % rotations.length];
            const isBroken = brokenIds[photo.id];
            const showDelete = canDeletePhoto(photo);
            return (
              <motion.article
                key={photo.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2) }}
                className={`group relative rounded-xl bg-[#fffaf7] p-3 pb-5 text-[#2b193d] shadow-[0_20px_44px_-18px_rgba(7,3,20,0.85)] transition-transform duration-200 hover:-translate-y-1.5 hover:rotate-0 ${rot}`}
              >
                {/* Cute pastel washi tape strip */}
                <span
                  aria-hidden="true"
                  className={`mx-auto -mt-5 mb-2 block h-3.5 w-16 -rotate-2 rounded-xs shadow-xs ${
                    idx % 2 === 0 ? 'bg-purple-200/85' : 'bg-pink-200/85'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#f3e8ff]">
                    {!isBroken ? (
                      <img
                        src={photo.url}
                        alt={photo.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100 text-purple-600">
                        <Heart className="h-7 w-7 fill-pink-200" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="mt-3 px-1">
                    {photo.dateLabel && (
                      <p className="text-[11px] font-medium text-[#7e22ce]">
                        {photo.dateLabel}
                      </p>
                    )}
                    <h3 className="font-display mt-0.5 text-xl font-semibold text-[#2b193d]">
                      {photo.title}
                    </h3>
                    {photo.caption && (
                      <p className="font-handwritten mt-0.5 line-clamp-2 text-lg leading-snug text-[#5b3d7a]">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                </button>

                {/* Manage actions (edit caption / authorized delete) */}
                <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-purple-100 pt-2.5">
                  <button
                    type="button"
                    aria-label={`Edit ${photo.title}`}
                    onClick={() => {
                      setEditingPhoto(photo);
                      setEditTitle(photo.title);
                      setEditCaption(photo.caption);
                    }}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#6b21a8] transition-colors hover:bg-purple-100"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  {showDelete && (
                    <button
                      type="button"
                      aria-label={`Delete ${photo.title}`}
                      onClick={() => setDeleteTarget(photo)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#9d174d] transition-colors hover:bg-pink-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c061b]/90 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="galaxy-glass relative w-full max-w-3xl overflow-hidden rounded-3xl p-4 sm:p-6"
            >
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIdx(null)}
                className="absolute top-5 right-5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#120b24]/75 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative overflow-hidden rounded-2xl bg-[#0e081f]">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-full object-contain"
                />
                {gallery.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + gallery.photos.length) % gallery.photos.length
                        )
                      }
                      className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#120b24]/75 text-white hover:bg-white/25"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => setLightboxIdx((lightboxIdx + 1) % gallery.photos.length)}
                      className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#120b24]/75 text-white hover:bg-white/25"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {activePhoto.title}
                  </h3>
                  {activePhoto.caption && (
                    <p className="font-handwritten mt-1 text-xl text-pink-200">
                      {activePhoto.caption}
                    </p>
                  )}
                  {activePhoto.description && (
                    <p className="mt-1.5 text-sm text-purple-100/80">
                      {activePhoto.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-xs text-purple-200/75">
                  {activePhoto.dateLabel ? `${activePhoto.dateLabel} · ` : ''}
                  {lightboxIdx + 1} / {gallery.photos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Caption Modal */}
      {editingPhoto && (
        <div
          onClick={() => setEditingPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c061b]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
            className="galaxy-glass w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <h3 className="font-display text-2xl font-semibold text-white">Edit Memory</h3>
            <div>
              <label className="block text-xs font-medium text-purple-100">Title</label>
              <input
                type="text"
                maxLength={80}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-purple-200/25 bg-[#120b24]/70 px-3.5 py-2 text-sm text-white focus:border-pink-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-purple-100">Caption</label>
              <textarea
                rows={3}
                maxLength={180}
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                className="mt-1 w-full rounded-xl border border-purple-200/25 bg-[#120b24]/70 px-3.5 py-2 text-sm text-white focus:border-pink-300 focus:outline-none"
              />
            </div>
            {errorMsg && <p className="text-xs text-pink-200">{errorMsg}</p>}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="min-h-[42px] cursor-pointer rounded-full border border-purple-200/25 px-4 py-2 text-xs font-semibold text-purple-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="moon-glow-btn min-h-[42px] cursor-pointer rounded-full px-5 py-2 text-xs font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c061b]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="galaxy-glass w-full max-w-sm rounded-3xl p-6 text-center"
          >
            <h3 className="font-display text-2xl font-semibold text-white">
              Remove this memory?
            </h3>
            <p className="mt-2 text-sm text-purple-100/80">
              “{deleteTarget.title}” will be removed permanently.
            </p>
            {errorMsg && <p className="mt-2 text-xs text-pink-200">{errorMsg}</p>}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] flex-1 cursor-pointer rounded-full border border-purple-200/25 text-xs font-semibold text-purple-100"
              >
                Keep
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[44px] flex-1 cursor-pointer rounded-full bg-rose-500/85 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {deleting ? 'Removing...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
