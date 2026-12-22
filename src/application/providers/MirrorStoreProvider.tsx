import React, { createContext, useContext } from 'react';
import type { IMirrorStorePort } from '@/core/ports/MirrorStorePort';
import { useExpoFileMirrorStore } from '@/adapters/expo-file-system/ExpoFileMirrorStoreAdapter';

const MirrorStoreContext = createContext<IMirrorStorePort | null>(null);

/** Props accepted by {@link MirrorStoreProvider}. */
export type MirrorStoreProviderProps = {
  /** Subtree that can consume the mirror store port via {@link useMirrorStore}. */
  children: React.ReactNode;
};

/**
 * Provides the mirror store port to the React subtree via context.
 *
 * Wrap the application root with this component so that {@link useMirrorStore}
 * can tell how each camera was last shown, without coupling to
 * `expo-file-system` directly.
 */
export function MirrorStoreProvider({ children }: Readonly<MirrorStoreProviderProps>) {
  const value = useExpoFileMirrorStore();
  return <MirrorStoreContext.Provider value={value}>{children}</MirrorStoreContext.Provider>;
}

/**
 * Returns the {@link IMirrorStorePort} provided by the nearest
 * {@link MirrorStoreProvider} ancestor.
 *
 * Throws if called outside of a `MirrorStoreProvider` tree.
 */
export function useMirrorStore(): IMirrorStorePort {
  const ctx = useContext(MirrorStoreContext);
  if (!ctx) {
    throw new Error('useMirrorStore must be used inside a <MirrorStoreProvider>');
  }
  return ctx;
}
