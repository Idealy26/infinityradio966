import { createContext, useContext } from 'react';

export type ToastKind = 'success' | 'error';
export type Notify = (text: string, kind?: ToastKind) => void;

export const ToastContext = createContext<Notify>(() => undefined);

/** Affiche une notification en bas à droite de la console. */
export const useToast = () => useContext(ToastContext);
