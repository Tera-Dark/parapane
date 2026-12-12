import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { Translations } from '../i18n/translations';
import type {
  CardCopy,
  CardCraft,
  CardProjectState,
  CoatingId,
  LayerConfig,
  LayerKey,
  Locale,
  ParaPaneSplitPlan,
  SceneId,
  TemplateId,
} from '../types/card';
import { loadImageElement, processImageWithMatting } from '../utils/alphaMatting';
import { computeWallpaperCoverScale } from '../utils/layerLayout';
import { ASPECT_RATIOS, resolveAspectSpec } from '../types/card';
import { cardProjectReducer, createCardHistoryState } from '../utils/cardProjectReducer';
import {
  deserializeProject,
  loadDraftFromStorage,
  saveDraftToStorage,
  serializeProject,
} from '../utils/projectSerializer';
import { loadAutoDraftRecord, saveAutoDraftRecord } from '../utils/resourceStore';
import {
  buildProjectStateFromSamplePack,
  getSamplePackPreset,
  resolveProcessedSampleUrl,
  SAMPLE_PACKS,
  type SampleLayerPreset,
} from '../utils/samplePacks';
import { TEMPLATE_DEFAULTS } from '../utils/templates';

export const SCENE_ORDER: SceneId[] = ['blinds', 'abyss', 'lighttable', 'concrete', 'botanical'];
export const ALL_LAYER_KEYS: LayerKey[] = ['l1', 'l2', 'l3', 'l4'];

export function presetToLayerConfig(
  id: LayerKey,
  p: SampleLayerPreset,
  locale: Locale = 'zh'
): LayerConfig {
  return {
    id,
    customName: locale === 'zh' ? p.customNameZh : p.customNameEn,
    visible: true,
    scale: p.scale,
    offsetX: p.offsetX,
    offsetY: p.offsetY,
    rotation: 0,
    opacity: p.opacity,
    alphaMode: p.alphaMode,
    tolerance: p.tolerance,
    feather: p.feather,
    edgeChoke: 0,
    blend: 'normal',
    zOffset: 0,
    sourceUrl: p.url,
    processedUrl: p.needsMatting ? null : p.url,
    fileName: p.fileName,
  };
}

function readUrlLaunchOverride(): {
  hasPackOverride: boolean;
  packId: string | null;
  pureOverride: boolean | null;
  sceneOverride: SceneId | null;
} {
  if (typeof window === 'undefined') {
    return { hasPackOverride: false, packId: null, pureOverride: null, sceneOverride: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawPack = params.get('pack')?.trim() ?? '';
  const matchedPack = rawPack && SAMPLE_PACKS.some((p) => p.id === rawPack) ? rawPack : null;
  const rawPure = params.get('pure');
  const pureOverride = rawPure === '1' || rawPure === 'true' ? true : rawPure === '0' || rawPure === 'false' ? false : null;
  const rawScene = params.get('scene') as SceneId | null;
  const sceneOverride = rawScene && SCENE_ORDER.includes(rawScene) ? rawScene : null;
  return {
    hasPackOverride: Boolean(matchedPack),
    packId: matchedPack,
    pureOverride,
    sceneOverride,
  };
}

function buildInitialProject(locale: Locale): { state: CardProjectState; hasUrlPackOverride: boolean } {
  const urlOverride = readUrlLaunchOverride();
  if (urlOverride.hasPackOverride && urlOverride.packId) {
    const state = buildProjectStateFromSamplePack(urlOverride.packId, locale);
    if (urlOverride.pureOverride !== null) state.craft.pureMode = urlOverride.pureOverride;
    if (urlOverride.sceneOverride) state.scene = urlOverride.sceneOverride;
    return { state, hasUrlPackOverride: true };
  }

  const base = buildProjectStateFromSamplePack(SAMPLE_PACKS[0].id, locale);

  const saved = loadDraftFromStorage();
  if (!saved) return { state: base, hasUrlPackOverride: false };

  // Refresh built-in sample pack asset URLs so stale cached paths from prior builds never break
  if (saved.samplePackId && SAMPLE_PACKS.some((p) => p.id === saved.samplePackId)) {
    const savedPresets = getSamplePackPreset(saved.samplePackId);
    for (const k of ALL_LAYER_KEYS) {
      const current = saved.layers[k];
      const expected = savedPresets[k];
      if (!current.sourceUrl || (!current.sourceUrl.startsWith('data:') && current.sourceUrl !== expected.url)) {
        saved.layers[k] = {
          ...current,
          sourceUrl: expected.url,
          processedUrl: expected.needsMatting ? null : expected.url,
          fileName: expected.fileName,
        };
      }
    }
  }

  return { state: saved, hasUrlPackOverride: false };
}

const DISCRETE_CRAFT_KEYS = new Set<keyof CardCraft>([
  'aspectRatio',
  'hole',
  'grommet',
  'fx',
  'livingMotion',
  'pureMode',
]);

const DISCRETE_LAYER_KEYS = new Set<keyof LayerConfig>([
  'visible',
  'alphaMode',
  'feather',
  'edgeChoke',
  'blend',
]);

export function useCardProject(
  locale: Locale,
  t: Translations,
  showToast: (msg: string) => void
) {
  const initialLaunchRef = useRef<{ state: CardProjectState; hasUrlPackOverride: boolean } | null>(
    null
  );
  if (!initialLaunchRef.current) {
    initialLaunchRef.current = buildInitialProject(locale);
  }

  const [historyState, dispatch] = useReducer(
    cardProjectReducer,
    initialLaunchRef.current.state,
    (initialProject) => createCardHistoryState(initialProject)
  );

  const project = historyState.project;
  const projectRef = useRef(project);
  projectRef.current = project;
  const hasUrlPackOverrideRef = useRef(initialLaunchRef.current.hasUrlPackOverride);

  const burstTimerRef = useRef<number | null>(null);
  const inBurstRef = useRef(false);

  const resetHistoryBurst = useCallback(() => {
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    inBurstRef.current = false;
  }, []);

  // Hydrate stripped localStorage draft from IndexedDB + run pending smart matting on mount
  useEffect(() => {
    let cancelled = false;
    async function hydrateInitialLayers() {
      let working = projectRef.current;

      if (!hasUrlPackOverrideRef.current) {
        const hadStrippedLayer = ALL_LAYER_KEYS.some(
          (k) => Boolean(working.layers[k].fileName && !working.layers[k].sourceUrl)
        );
        const hasLocalDraft = Boolean(loadDraftFromStorage());
        if (hadStrippedLayer || !hasLocalDraft) {
          const idbFile = await loadAutoDraftRecord();
          if (!cancelled && idbFile) {
            const parsed = deserializeProject(JSON.stringify(idbFile));
            if (parsed.ok) {
              working = parsed.project;
              dispatch({ type: 'HYDRATE_SILENT', updater: () => parsed.project });
            }
          }
        }
      }

      const updates: Partial<Record<LayerKey, string>> = {};
      for (const k of ALL_LAYER_KEYS) {
        const layer = working.layers[k];
        if (layer.sourceUrl && (!layer.processedUrl || layer.alphaMode !== 'none')) {
          try {
            updates[k] = await processImageWithMatting(layer.sourceUrl, {
              mode: layer.alphaMode,
              tolerance: layer.tolerance,
              feather: layer.feather,
              edgeChoke: layer.edgeChoke ?? 0,
            });
          } catch {
            updates[k] = layer.sourceUrl;
          }
        }
      }
      if (!cancelled && Object.keys(updates).length > 0) {
        dispatch({
          type: 'HYDRATE_SILENT',
          updater: (prev) => {
            const nextLayers = { ...prev.layers };
            for (const k of Object.keys(updates) as LayerKey[]) {
              if (nextLayers[k].sourceUrl) {
                nextLayers[k] = { ...nextLayers[k], processedUrl: updates[k]! };
              }
            }
            return { ...prev, layers: nextLayers };
          },
        });
      }
    }
    void hydrateInitialLayers();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced auto-save draft to localStorage + full IndexedDB snapshot (never loses heavy uploads)
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveDraftToStorage(project);
      void saveAutoDraftRecord(serializeProject(project)).catch(() => {
        // Fallback already attempted in localStorage
      });
    }, 400);
    return () => window.clearTimeout(id);
  }, [project]);

  const commitChange = useCallback(
    (updater: (prev: CardProjectState) => CardProjectState) => {
      resetHistoryBurst();
      dispatch({ type: 'COMMIT', updater });
    },
    [resetHistoryBurst]
  );

  const commitCoalesced = useCallback((updater: (prev: CardProjectState) => CardProjectState) => {
    if (!inBurstRef.current) {
      inBurstRef.current = true;
      dispatch({ type: 'COMMIT', updater });
    } else {
      dispatch({ type: 'UPDATE_TRANSIENT', updater });
    }
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      inBurstRef.current = false;
      burstTimerRef.current = null;
    }, 600);
  }, []);

  const handleUndo = useCallback(() => {
    resetHistoryBurst();
    dispatch({ type: 'UNDO' });
  }, [resetHistoryBurst]);

  const handleRedo = useCallback(() => {
    resetHistoryBurst();
    dispatch({ type: 'REDO' });
  }, [resetHistoryBurst]);

  const loadFileIntoLayer = useCallback(
    async (file: File, layerKey: LayerKey) => {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const defaultMode = layerKey === 'l3' ? 'flood-fill' : 'luminance';
      const defaultTol = layerKey === 'l3' ? 28 : 22;
      const processedUrl = await processImageWithMatting(dataUrl, {
        mode: defaultMode,
        tolerance: defaultTol,
        feather: true,
      });

      commitChange((prev) => ({
        ...prev,
        samplePackId: null,
        layers: {
          ...prev.layers,
          [layerKey]: {
            ...prev.layers[layerKey],
            visible: true,
            alphaMode: defaultMode,
            tolerance: defaultTol,
            sourceUrl: dataUrl,
            processedUrl,
            fileName: file.name,
          },
        },
      }));
    },
    [commitChange]
  );

  const handleBatchFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
      if (files.length === 0) return;

      if (files.length === 1) {
        await loadFileIntoLayer(files[0], 'l3');
        showToast(t.toasts.loadedLayer(t.layers.l3Name));
      } else if (files.length === 2) {
        await loadFileIntoLayer(files[0], 'l1');
        await loadFileIntoLayer(files[1], 'l3');
        showToast(t.toasts.batchLoaded(2));
      } else if (files.length === 3) {
        await loadFileIntoLayer(files[0], 'l1');
        await loadFileIntoLayer(files[1], 'l3');
        await loadFileIntoLayer(files[2], 'l4');
        showToast(t.toasts.batchLoaded(3));
      } else {
        await loadFileIntoLayer(files[0], 'l1');
        await loadFileIntoLayer(files[1], 'l2');
        await loadFileIntoLayer(files[2], 'l3');
        await loadFileIntoLayer(files[3], 'l4');
        showToast(t.toasts.batchLoaded(4));
      }
    },
    [loadFileIntoLayer, showToast, t]
  );

  const handleSelectSamplePack = useCallback(
    async (packId: string) => {
      const meta = SAMPLE_PACKS.find((p) => p.id === packId) ?? SAMPLE_PACKS[0];
      const presets = getSamplePackPreset(meta.id);

      const resolvedEntries = await Promise.all(
        ALL_LAYER_KEYS.map(async (k) => {
          const processed = await resolveProcessedSampleUrl(presets[k]);
          return [k, processed] as const;
        })
      );

      const resolvedMap = Object.fromEntries(resolvedEntries) as Record<LayerKey, string | null>;

      commitChange((prev) => ({
        ...prev,
        scene: meta.recommendedScene,
        template: meta.recommendedTemplate,
        coating: meta.recommendedCoating,
        samplePackId: meta.id,
        customBehindSvg: null,
        customFrontSvg: null,
        copy: locale === 'zh' ? { ...meta.copyZh } : { ...meta.copyEn },
        craft: {
          ...prev.craft,
          aspectRatio: meta.recommendedAspectRatio ?? '64:100',
          customWidthMm: meta.recommendedCustomWidthMm ?? prev.craft.customWidthMm,
          customHeightMm: meta.recommendedCustomHeightMm ?? prev.craft.customHeightMm,
          fx: meta.recommendedFx,
          pureMode: Boolean(meta.recommendedPureMode),
        },
        layers: {
          l1: { ...presetToLayerConfig('l1', presets.l1, locale), processedUrl: resolvedMap.l1 },
          l2: { ...presetToLayerConfig('l2', presets.l2, locale), processedUrl: resolvedMap.l2 },
          l3: { ...presetToLayerConfig('l3', presets.l3, locale), processedUrl: resolvedMap.l3 },
          l4: { ...presetToLayerConfig('l4', presets.l4, locale), processedUrl: resolvedMap.l4 },
        },
      }));
      showToast(t.toasts.packLoaded(locale === 'zh' ? meta.nameZh : meta.nameEn));
    },
    [commitChange, locale, showToast, t]
  );

  const handleUpdateLayer = useCallback(
    async (key: LayerKey, patch: Partial<LayerConfig>, reprocessAlpha = false) => {
      const currentLayer = projectRef.current.layers[key];
      const nextLayer: LayerConfig = { ...currentLayer, ...patch };

      if (reprocessAlpha && nextLayer.sourceUrl) {
        nextLayer.processedUrl = await processImageWithMatting(nextLayer.sourceUrl, {
          mode: nextLayer.alphaMode,
          tolerance: nextLayer.tolerance,
          feather: nextLayer.feather,
          edgeChoke: nextLayer.edgeChoke ?? 0,
        });
      }

      const patchKeys = Object.keys(patch) as (keyof LayerConfig)[];
      const isDiscrete =
        patchKeys.length > 0 && patchKeys.every((k) => DISCRETE_LAYER_KEYS.has(k));

      const applyFn = isDiscrete ? commitChange : commitCoalesced;
      applyFn((prev) => ({
        ...prev,
        layers: {
          ...prev.layers,
          [key]: nextLayer,
        },
      }));
    },
    [commitChange, commitCoalesced]
  );

  const handleSwapLayers = useCallback(
    (a: LayerKey, b: LayerKey) => {
      if (a === b) return;
      commitChange((prev) => {
        const layerA = prev.layers[a];
        const layerB = prev.layers[b];
        return {
          ...prev,
          samplePackId: null,
          layers: {
            ...prev.layers,
            [a]: { ...layerB, id: a },
            [b]: { ...layerA, id: b },
          },
        };
      });
    },
    [commitChange]
  );

  const handleClearLayer = useCallback(
    (key: LayerKey) => {
      commitChange((prev) => ({
        ...prev,
        samplePackId: null,
        layers: {
          ...prev.layers,
          [key]: {
            ...prev.layers[key],
            sourceUrl: null,
            processedUrl: null,
            fileName: null,
          },
        },
      }));
    },
    [commitChange]
  );

  const handleResetLayer = useCallback(
    (key: LayerKey) => {
      commitChange((prev) => ({
        ...prev,
        layers: {
          ...prev.layers,
          [key]: {
            ...prev.layers[key],
            scale: 1,
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
            opacity: 1,
            zOffset: 0,
            blend: 'normal',
          },
        },
      }));
    },
    [commitChange]
  );

  const handleSelectScene = useCallback(
    (scene: SceneId) => {
      commitChange((prev) => ({ ...prev, scene }));
      showToast(t.toasts.sceneChanged(t.scenes[scene]));
    },
    [commitChange, showToast, t]
  );

  const handleCycleScene = useCallback(() => {
    const idx = SCENE_ORDER.indexOf(projectRef.current.scene);
    const next = SCENE_ORDER[(idx + 1) % SCENE_ORDER.length];
    handleSelectScene(next);
  }, [handleSelectScene]);

  const handleSelectTemplate = useCallback(
    (tpl: TemplateId) => {
      commitChange((prev) => ({
        ...prev,
        template: tpl,
        customBehindSvg: null,
        customFrontSvg: null,
      }));
    },
    [commitChange]
  );

  const handleUpdateCustomSvg = useCallback(
    (behindSvg: string | null, frontSvg: string | null) => {
      commitCoalesced((prev) => ({
        ...prev,
        customBehindSvg: behindSvg,
        customFrontSvg: frontSvg,
      }));
    },
    [commitCoalesced]
  );

  const handleUpdateCopy = useCallback(
    (patch: Partial<CardCopy>) => {
      commitCoalesced((prev) => ({
        ...prev,
        copy: { ...prev.copy, ...patch },
      }));
    },
    [commitCoalesced]
  );

  const handleFillTemplateCopy = useCallback(() => {
    commitChange((prev) => ({
      ...prev,
      copy: { ...TEMPLATE_DEFAULTS[prev.template] },
    }));
    showToast(t.toasts.copyFilled);
  }, [commitChange, showToast, t]);

  const handleSelectCoating = useCallback(
    (coating: CoatingId) => {
      commitChange((prev) => ({ ...prev, coating }));
    },
    [commitChange]
  );

  const handleUpdateCraft = useCallback(
    (patch: Partial<CardCraft>) => {
      const patchKeys = Object.keys(patch) as (keyof CardCraft)[];
      const isDiscrete =
        patchKeys.length > 0 && patchKeys.every((k) => DISCRETE_CRAFT_KEYS.has(k));
      const applyFn = isDiscrete ? commitChange : commitCoalesced;
      applyFn((prev) => ({
        ...prev,
        craft: { ...prev.craft, ...patch },
      }));
    },
    [commitChange, commitCoalesced]
  );

  const handleApplyGeneratedLayer = useCallback(
    (key: LayerKey, rawUrl: string, processedUrl: string, fileName: string, zOffset?: number) => {
      commitChange((prev) => ({
        ...prev,
        samplePackId: null,
        layers: {
          ...prev.layers,
          [key]: {
            ...prev.layers[key],
            visible: true,
            alphaMode: 'none',
            scale: 1.0,
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
            opacity: key === 'l1' ? 0.85 : 1.0,
            zOffset: typeof zOffset === 'number' ? zOffset : prev.layers[key].zOffset,
            sourceUrl: rawUrl,
            processedUrl,
            fileName,
          },
        },
      }));
    },
    [commitChange]
  );

  const handleApplySplitPlanMeta = useCallback(
    (plan: ParaPaneSplitPlan) => {
      commitChange((prev) => {
        const nextLayers = { ...prev.layers };
        for (const item of plan.layers) {
          nextLayers[item.layerKey] = {
            ...nextLayers[item.layerKey],
            customName: item.role
              ? `${item.layerKey.toUpperCase()} ${item.role}`
              : nextLayers[item.layerKey].customName,
            zOffset: item.zOffset,
          };
        }
        return {
          ...prev,
          copy: plan.recommendedCopy ? { ...prev.copy, ...plan.recommendedCopy } : prev.copy,
          craft: plan.recommendedFx ? { ...prev.craft, fx: plan.recommendedFx } : prev.craft,
          layers: nextLayers,
        };
      });
    },
    [commitChange]
  );

  const handleApplyWallpaperWorkflow = useCallback(
    async (
      targetRatio?: '9:20' | '9:19.5' | '9:16' | '16:9' | '16:10' | '21:9',
      fitCoverOnly = false
    ) => {
      const current = projectRef.current;
      const effectiveRatio = fitCoverOnly ? current.craft.aspectRatio : targetRatio ?? '9:20';
      const spec =
        effectiveRatio === 'custom'
          ? resolveAspectSpec(current.craft)
          : ASPECT_RATIOS[effectiveRatio];

      const updatedScales: Partial<Record<LayerKey, number>> = {};
      for (const k of ALL_LAYER_KEYS) {
        const layer = current.layers[k];
        const url = layer.processedUrl ?? layer.sourceUrl;
        if (!url) continue;
        try {
          const img = await loadImageElement(url);
          updatedScales[k] = computeWallpaperCoverScale(
            k,
            spec.exportW,
            spec.exportH,
            img.width,
            img.height,
            1.14
          );
        } catch {
          // keep current scale if image dimensions unavailable
        }
      }

      commitChange((prev) => {
        const nextLayers = { ...prev.layers };
        for (const k of ALL_LAYER_KEYS) {
          if (typeof updatedScales[k] === 'number') {
            nextLayers[k] = {
              ...nextLayers[k],
              scale: updatedScales[k]!,
              offsetX: 0,
              offsetY: 0,
            };
          }
        }
        return {
          ...prev,
          craft: {
            ...prev.craft,
            ...(fitCoverOnly ? {} : { aspectRatio: effectiveRatio }),
            pureMode: true,
            livingMotion: true,
          },
          layers: nextLayers,
        };
      });

      showToast(
        fitCoverOnly
          ? t.toasts.wallpaperFitted
          : t.toasts.wallpaperPresetApplied(targetRatio ?? '9:20')
      );
    },
    [commitChange, showToast, t]
  );

  const handleImportProjectFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      const parsed = deserializeProject(text);
      if (!parsed.ok) {
        showToast(t.toasts.projectInvalid(parsed.error));
        return false;
      }

      const restored = parsed.project;
      for (const key of ALL_LAYER_KEYS) {
        const l = restored.layers[key];
        if (l.sourceUrl) {
          l.processedUrl = await processImageWithMatting(l.sourceUrl, {
            mode: l.alphaMode,
            tolerance: l.tolerance,
            feather: l.feather,
            edgeChoke: l.edgeChoke ?? 0,
          });
        }
      }

      commitChange(() => restored);
      showToast(t.toasts.projectLoaded);
      return true;
    },
    [commitChange, showToast, t]
  );

  return {
    project,
    projectRef,
    canUndo: historyState.past.length > 0,
    canRedo: historyState.future.length > 0,
    commitChange,
    handleUndo,
    handleRedo,
    loadFileIntoLayer,
    handleBatchFiles,
    handleSelectSamplePack,
    handleUpdateLayer,
    handleSwapLayers,
    handleClearLayer,
    handleResetLayer,
    handleSelectScene,
    handleCycleScene,
    handleSelectTemplate,
    handleUpdateCustomSvg,
    handleUpdateCopy,
    handleFillTemplateCopy,
    handleSelectCoating,
    handleUpdateCraft,
    handleApplyGeneratedLayer,
    handleApplySplitPlanMeta,
    handleApplyWallpaperWorkflow,
    handleImportProjectFile,
  };
}
