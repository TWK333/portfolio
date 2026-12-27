import { useImperativeHandle, useRef, type ReactNode, type Ref } from "react";

export type DetailsDialogHandle = {
  open: () => void;
};

type DetailsDialogProps = {
  ref: Ref<DetailsDialogHandle>;
  id: string;
  title: string;
  subtitle?: string;
  closeLabel: string;
  children: ReactNode;
};

export function DetailsDialog({
  ref,
  id,
  title,
  subtitle,
  closeLabel,
  children,
}: DetailsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    open() {
      dialog.current?.showModal();
      content.current?.scrollTo(0, 0);
    },
  }), []);

  return (
    <dialog ref={dialog} aria-labelledby={id} closedby="any">
      <form method="dialog">
        <button aria-label={closeLabel} className="round">
          ×
        </button>
      </form>
      <div className="case" ref={content} tabIndex={0}>
        <h3 id={id}>
          {title}
          {subtitle && <span>{subtitle}</span>}
        </h3>
        {children}
      </div>
    </dialog>
  );
}
