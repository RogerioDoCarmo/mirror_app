import type React from 'react';
import { createContext, useContext } from 'react';
import type { IViewStorePort } from '@/core/ports/ViewStorePort';
import { useExpoFileViewStore } from '@/adapters/expo-file-system/ExpoFileViewStoreAdapter';

const ViewStoreContext = createContext<IViewStorePort | null>(null);

/** Props accepted by {@link ViewStoreProvider}. */
export type ViewStoreProviderProps = {
  /** Subtree that can consume the view store port via {@link useViewStore}. */
  children: React.ReactNode;
};

/**
 * Provides the view store port to the React subtree via context.
 *
 * Wrap the application root with this component so that {@link useViewStore}
 * can tell how the screen was last left, without coupling to
 * `expo-file-system` directly.
 */
export function ViewStoreProvider({ children }: Readonly<ViewStoreProviderProps>) {
  const value = useExpoFileViewStore();
  return <ViewStoreContext.Provider value={value}>{children}</ViewStoreContext.Provider>;
}

/**
 * Returns the {@link IViewStorePort} provided by the nearest
 * {@link ViewStoreProvider} ancestor.
 *
 * Throws if called outside of a `ViewStoreProvider` tree.
 */
export function useViewStore(): IViewStorePort {
  const ctx = useContext(ViewStoreContext);
  if (!ctx) {
    throw new Error('useViewStore must be used inside a <ViewStoreProvider>');
  }
  return ctx;
}
