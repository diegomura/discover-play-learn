import { useEffect, useRef } from 'react';
import classNames from 'classnames';

const Drawer = ({ open, onClose, side = 'right', title, wide, children }) => {
  const ref = useRef();

  useEffect(() => {
    if (open) ref.current.showModal();
    else ref.current.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && onClose()}
      className={classNames(
        'drawer m-0 h-dvh max-h-none w-full bg-paper p-0 text-ink backdrop:bg-black/30',
        side === 'right' ? 'drawer-right ml-auto' : 'drawer-left mr-auto',
        side === 'right' ? 'border-l' : 'border-r',
        'border-line',
        wide ? 'max-w-2xl' : 'max-w-sm'
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5">
          <h2 className="label text-blue">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="label flex h-11 items-center px-2 hover:text-blue"
          >
            [ Close ]
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>
      </div>
    </dialog>
  );
};

export default Drawer;
