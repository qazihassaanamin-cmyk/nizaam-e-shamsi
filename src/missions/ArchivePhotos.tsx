import { useEffect, useRef, useState } from "react";
import { archiveByEvent, type ArchivePhoto } from "./archiveData";

function ArchiveImage({ photo, large = false }: { photo: ArchivePhoto; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (failed) return <span className="archive-photo-error">Photo unavailable. Official NASA source below.</span>;
  return <><img src={large ? photo.enlargement : photo.thumbnail} alt={photo.alt} loading={large ? "eager" : "lazy"} decoding={large ? "sync" : "async"} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />{!loaded && <span className="archive-photo-error" role="status">Loading NASA photograph…</span>}</>;
}

function PhotoViewer({ photo, onClose }: { photo: ArchivePhoto; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return (
    <dialog ref={dialogRef} className="archive-photo-dialog" onCancel={event => { event.preventDefault(); onClose(); }} aria-label={`NASA archive photo ${photo.id}`}>
      <header><div><p>Original NASA archive photograph</p><strong>{photo.id}</strong></div><button type="button" onClick={onClose} autoFocus>Close photo ×</button></header>
      <ArchiveImage key={photo.id} photo={photo} large />
      <p>{photo.caption}</p>
      <p>{photo.credit} · <a href={photo.source} target="_blank" rel="noreferrer">Official source</a> · <a href={photo.original} target="_blank" rel="noreferrer">Full-resolution original</a></p>
    </dialog>
  );
}

export function ArchivePhotos({ eventId }: { eventId: string }) {
  const photos = archiveByEvent[eventId];
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<ArchivePhoto | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  if (!photos) return null;
  const close = () => {
    setSelected(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };
  return (
    <details className="archive-inset" onToggle={e => setExpanded(e.currentTarget.open)}>
      <summary>From the archive <span>NASA photographs · {photos.length}</span></summary>
      {expanded && <div className="archive-photo-grid">
        {photos.map(photo => <figure key={photo.id}>
          <button type="button" aria-label={`Enlarge NASA photo ${photo.id}`} onClick={event => { triggerRef.current = event.currentTarget; setSelected(photo); }}>
            <ArchiveImage photo={photo} />
          </button>
          <figcaption><strong>{photo.id}</strong> · {photo.caption}<br />{photo.credit} · <a href={photo.source} target="_blank" rel="noreferrer">NASA archive</a></figcaption>
        </figure>)}
      </div>}
      {selected && <PhotoViewer photo={selected} onClose={close} />}
    </details>
  );
}
