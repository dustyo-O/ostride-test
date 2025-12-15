'use client';

import { block } from '@/shared/lib/bem';
import './Modal.module.css';

const b = block('modal');

export type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

export const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  // TODO: Implement modal component with BEM classes
  if (!isOpen) return null;

  return (
    <div className={b({ open: isOpen })}>
      <div className={b('overlay')} onClick={onClose} />
      <div className={b('container')}>
        <div className={b('header')}>
          <h2 className={b('title')}>{title}</h2>
          <button className={b('close-button')} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={b('content')}>{children}</div>
      </div>
    </div>
  );
};

