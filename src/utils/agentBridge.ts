import type {
  CardCopy,
  CardCraft,
  CardProjectState,
  LayerConfig,
  LayerKey,
  ParaPaneSplitPlan,
} from '../types/card';

/**
 * Open runtime bridge exposed on `window.__PARAPANE__` so external AI agents,
 * Banana3 skills, browser scripts, or ComfyUI connectors can inspect and drive
 * ParaPane programmatically without UI/framework lock-in.
 */
export interface ParaPaneAgentBridge {
  version: '1.0.0';
  getState: () => CardProjectState;
  setLayerImage: (
    key: LayerKey,
    imageUrl: string,
    options?: Partial<Pick<LayerConfig, 'scale' | 'offsetX' | 'offsetY' | 'rotation' | 'opacity' | 'zOffset' | 'fileName'>>
  ) => void;
  setCopy: (patch: Partial<CardCopy>) => void;
  setCraft: (patch: Partial<CardCraft>) => void;
  setCustomSvg: (behindSvg: string | null, frontSvg: string | null) => void;
  applySplitPlanMeta: (plan: ParaPaneSplitPlan) => void;
  loadProjectJson: (rawJson: string) => { ok: boolean; error?: string };
}

declare global {
  interface Window {
    __PARAPANE__?: ParaPaneAgentBridge;
  }
}

export function mountParaPaneAgentBridge(bridge: ParaPaneAgentBridge): () => void {
  if (typeof window === 'undefined') return () => {};
  window.__PARAPANE__ = bridge;
  return () => {
    if (window.__PARAPANE__ === bridge) {
      delete window.__PARAPANE__;
    }
  };
}
