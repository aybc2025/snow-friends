import { createContext, useContext } from 'react';

/** { runtime, gfx }: the 3D runtime (null in Simple mode) and which skin the DOM wears. */
export const StageContext = createContext({ runtime: null, gfx: 'simple' });
export const useStage = () => useContext(StageContext);
