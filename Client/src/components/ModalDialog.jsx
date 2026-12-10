import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

/**
 * Accessible native <dialog> modal following Modern Web Guidance:
 * - Uses showModal() for native top-layer, inert backdrop, Esc handling, and focus restoration
 * - Zero redundant role="dialog" or aria-modal attributes
 * - Includes closedby="any" plus pointer-bounds light-dismiss fallback for browsers without closedBy
 */
export default function ModalDialog({ open, onClose, title, children, maxWidth = 'max-w-xl' }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    dialog.addEventListener('close', handleClose);

    // Light-dismiss pointer-bounds fallback when native closedBy is unsupported
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };
    const onPointerUp = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...{ closedby: 'any' }}
      className={`w-full ${maxWidth} rounded-2xl bg-transparent p-0 shadow-2xl`}
    >
      {open && (
        <div className="rounded-2xl border border-slate-200 bg-white text-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h1 id={titleId} className="text-lg font-bold text-slate-900">
              {title}
            </h1>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={`Close ${title}`}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

