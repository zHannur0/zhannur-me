import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const subscribe = (onChange: () => void) => {
  const media = matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

/** Like motion's hook, but the first client render matches the server's HTML, so hydration never fails. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
