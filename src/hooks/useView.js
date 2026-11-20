import { createContext, useContext } from 'react';

/** { w, h, portrait, u, uw } from useOrientation, shared so every screen sees the same numbers. */
export const ViewContext = createContext({ w: 1024, h: 768, portrait: false, u: 1, uw: 1024 });
export const useView = () => useContext(ViewContext);
