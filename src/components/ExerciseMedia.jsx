import { Check, ImagePlus, Link, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';

function classNames(...items) {
  return items.filter(Boolean).join(' ');
}

export default function ExerciseMedia({ exercise, media, onSetMedia, onClearMedia, variant = 'card' }) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const defaultMedia = exercise.imageUrl
    ? {
        src: exercise.imageUrl,
        name: 'Imagen predeterminada',
        type: 'url',
      }
    : null;
  const activeMedia = media?.src ? media : defaultMedia;
  const [urlValue, setUrlValue] = useState(activeMedia?.src || '');
  const [urlError, setUrlError] = useState('');
  const hasMedia = Boolean(activeMedia?.src);
  const hasCustomMedia = Boolean(media?.src);

  const openEditor = () => {
    setUrlValue(activeMedia?.src || '');
    setUrlError('');
    setIsEditorOpen(true);
  };

  const handleSaveUrl = (event) => {
    event.preventDefault();
    const src = urlValue.trim();

    if (!src) {
      setUrlError('Escribe una URL de imagen.');
      return;
    }

    if (!/^https?:\/\//i.test(src)) {
      setUrlError('La URL debe comenzar con http:// o https://');
      return;
    }

    onSetMedia(exercise.id, {
      src,
      name: 'Imagen por URL',
      type: 'url',
    });
    setIsEditorOpen(false);
  };

  return (
    <>
      <div
        className={classNames(
          'relative overflow-hidden rounded-xl border border-slate-800 bg-black/20',
          variant === 'hero' ? 'min-h-64' : 'min-h-36'
        )}
      >
        {hasMedia ? (
          <>
            <button type="button" onClick={() => setIsZoomOpen(true)} className="block h-full w-full">
              <img
                src={activeMedia.src}
                alt={exercise.name}
                className={classNames('h-full w-full object-cover', variant === 'hero' ? 'max-h-[420px]' : 'max-h-56')}
              />
            </button>
            <button
              type="button"
              onClick={openEditor}
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-cyan/30 bg-[#071014]/85 text-cyan shadow-lg backdrop-blur transition hover:border-mint/40 hover:text-mint"
              aria-label="Editar URL de imagen"
            >
              <Pencil size={18} />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={openEditor}
            className="flex h-full min-h-36 w-full flex-col items-center justify-center gap-3 p-5 text-center text-slate-500 transition hover:text-cyan"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full border border-cyan/25 bg-cyan/10 text-cyan">
              <Link size={24} />
            </span>
            <span className="text-sm font-extrabold">Agregar URL de imagen</span>
          </button>
        )}
      </div>

      {hasCustomMedia && variant === 'hero' && (
        <button
          type="button"
          onClick={() => onClearMedia(exercise.id)}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs font-extrabold text-red-300 transition hover:bg-red-400/15"
        >
          <Trash2 size={15} />
          Quitar imagen
        </button>
      )}

      {isZoomOpen && hasMedia && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur">
          <div className="relative max-h-full w-full max-w-5xl overflow-hidden rounded-2xl border border-cyan/30 bg-ink p-3">
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/70 text-white"
              aria-label="Cerrar imagen"
            >
              <X size={21} />
            </button>
            <img src={activeMedia.src} alt={exercise.name} className="max-h-[86vh] w-full rounded-xl object-contain" />
          </div>
        </div>
      )}

      {isEditorOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur">
          <form onSubmit={handleSaveUrl} className="w-full max-w-lg rounded-2xl border border-cyan/25 bg-[#071014] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-cyan">Imagen del ejercicio</p>
                <h3 className="mt-1 text-lg font-black text-white">{exercise.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:border-cyan/40 hover:text-cyan"
                aria-label="Cerrar editor"
              >
                <X size={20} />
              </button>
            </div>

            <label htmlFor={`image-url-${exercise.id}`} className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
              URL de la imagen
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-800 bg-black/30 px-3 py-2 focus-within:border-cyan/50">
              <ImagePlus size={18} className="shrink-0 text-cyan" />
              <input
                id={`image-url-${exercise.id}`}
                type="url"
                value={urlValue}
                onChange={(event) => {
                  setUrlValue(event.target.value);
                  setUrlError('');
                }}
                placeholder="https://ejemplo.com/imagen.jpg"
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-white outline-none placeholder:text-slate-600"
              />
            </div>
            {urlError && <p className="mt-2 text-sm font-bold text-red-300">{urlError}</p>}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {hasCustomMedia && (
                <button
                  type="button"
                  onClick={() => {
                    onClearMedia(exercise.id);
                    setIsEditorOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm font-extrabold text-red-300 transition hover:bg-red-400/15"
                >
                  <Trash2 size={16} />
                  Quitar
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg border border-mint/30 bg-mint px-4 py-2 text-sm font-black text-ink transition hover:bg-cyan"
              >
                <Check size={17} />
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
