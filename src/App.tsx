import { LayoutGrid, Layers, Sliders, Sparkles, Type, Wand2, X } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AcrylicCardStage } from './components/AcrylicCardStage';
import { TopBar } from './components/TopBar';
import { CopyTab } from './components/inspector/CopyTab';
import { CraftTab } from './components/inspector/CraftTab';
import { LayersTab } from './components/inspector/LayersTab';
import { OpticalTab } from './components/inspector/OpticalTab';
import { TemplatesTab } from './components/inspector/TemplatesTab';
import { ALL_LAYER_KEYS, presetToLayerConfig, SCENE_ORDER, useCardProject } from './hooks/useCardProject';
import { useWorkspaceLibrary } from './hooks/useWorkspaceLibrary';
import { TRANSLATIONS } from './i18n/translations';
import type {
  CardProjectState,
  ExplodedLayerId,
  InspectorTab,
  LayerKey,
  Locale,
  RelayApiProfile,
} from './types/card';
import { isWallpaperAspect, SCENE_META } from './types/card';
import { mountParaPaneAgentBridge } from './utils/agentBridge';
import {
  copyCardPNGToClipboard,
  exportDieCutVectorSVG,
  exportGalleryScenePNG,
  exportIndividualLayersPNG,
  exportPrintDieCutPNG,
  exportShareCardPNG,
  exportTransparentPNG,
} from './utils/canvasExporter';
import { deserializeProject, serializeProject } from './utils/projectSerializer';
import { loadNonSecretRelayProfile, saveNonSecretRelayProfile } from './utils/relayImageApi';
import {
  getSamplePackPreset,
  resolveProcessedSampleUrl,
  SAMPLE_PACKS,
} from './utils/samplePacks';

const AiSplitPanel = lazy(() =>
  import('./components/AiSplitPanel').then((m) => ({ default: m.AiSplitPanel }))
);
const ExportModal = lazy(() =>
  import('./components/ExportModal').then((m) => ({ default: m.ExportModal }))
);
const ResourceManagerDrawer = lazy(() =>
  import('./components/ResourceManagerDrawer').then((m) => ({ default: m.ResourceManagerDrawer }))
);
const ShowcaseGalleryModal = lazy(() =>
  import('./components/ShowcaseGalleryModal').then((m) => ({ default: m.ShowcaseGalleryModal }))
);

const DOCK_TABS: { id: InspectorTab; icon: typeof Layers }[] = [
  { id: 'layers', icon: Layers },
  { id: 'ai', icon: Wand2 },
  { id: 'templates', icon: LayoutGrid },
  { id: 'text', icon: Type },
  { id: 'optical', icon: Sparkles },
  { id: 'craft', icon: Sliders },
];

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = window.localStorage.getItem('parapane:locale');
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {
      // ignore
    }
    return 'zh';
  });

  const [desktopTab, setDesktopTab] = useState<InspectorTab>('layers');
  const [mobileTab, setMobileTab] = useState<InspectorTab | null>(null);
  const [exploded, setExploded] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [focusedLayer, setFocusedLayer] = useState<ExplodedLayerId | null>(null);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportInitialTab, setExportInitialTab] = useState<'wallpaper' | 'card'>('card');
  const [exportBusy, setExportBusy] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ label: string; pct: number } | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [showcaseOpen, setShowcaseOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [relayProfile, setRelayProfile] = useState<RelayApiProfile>(() =>
    loadNonSecretRelayProfile()
  );

  const exportAbortRef = useRef<AbortController | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const batchFileInputRef = useRef<HTMLInputElement>(null);
  const projectFileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetLayerRef = useRef<LayerKey>('l3');

  const t = TRANSLATIONS[locale];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const {
    project,
    projectRef,
    canUndo,
    canRedo,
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
  } = useCardProject(locale, t, showToast);

  const library = useWorkspaceLibrary({
    locale,
    t,
    project,
    commitChange,
    showToast,
    onCloseLibrary: () => setLibraryOpen(false),
  });

  const isDarkScene = SCENE_META[project.scene].dark;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkScene);
  }, [isDarkScene]);

  useEffect(() => {
    try {
      window.localStorage.setItem('parapane:locale', locale);
    } catch {
      // ignore
    }
  }, [locale]);

  useEffect(() => {
    saveNonSecretRelayProfile(relayProfile);
  }, [relayProfile]);

  const quickSaveRef = useRef<(() => Promise<void>) | null>(null);
  quickSaveRef.current = () => library.handleSaveCurrentCard(false);

  // Clipboard Ctrl/Cmd+V image paste
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void loadFileIntoLayer(file, 'l3').then(() => showToast(t.toasts.pastedImage));
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [loadFileIntoLayer, showToast, t]);

  const handleTogglePureMode = useCallback(() => {
    const nextPure = !Boolean(projectRef.current.craft.pureMode);
    commitChange((prev) => ({
      ...prev,
      craft: {
        ...prev.craft,
        pureMode: nextPure,
      },
    }));
    showToast(nextPure ? t.toasts.pureModeOn : t.toasts.pureModeOff);
  }, [commitChange, projectRef, showToast, t]);

  // Studio Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isTyping) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void quickSaveRef.current?.();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (!exportBusy) setExportOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        if (!exportBusy) setExportOpen(false);
        setLibraryOpen(false);
        setShowcaseOpen(false);
        setMobileTab(null);
        return;
      }
      if (isTyping || exportOpen || libraryOpen || showcaseOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setExploded((prev) => {
          const next = !prev;
          if (!next) setFocusedLayer(null);
          showToast(next ? t.toasts.explodedOn : t.toasts.explodedOff);
          return next;
        });
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handleTogglePureMode();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        try {
          if (document.fullscreenElement) {
            void document.exitFullscreen?.();
          } else {
            void document.getElementById('stage')?.requestFullscreen?.();
          }
        } catch {
          // ignore fullscreen errors
        }
      } else if (e.key.toLowerCase() === 'r') {
        setResetSignal((n) => n + 1);
        showToast(t.toasts.viewReset);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const sc = SCENE_ORDER[Number(e.key) - 1];
        if (sc) {
          commitChange((prev) => ({ ...prev, scene: sc }));
          showToast(t.toasts.sceneChanged(t.scenes[sc]));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    commitChange,
    exportBusy,
    exportOpen,
    handleRedo,
    handleTogglePureMode,
    handleUndo,
    libraryOpen,
    showToast,
    showcaseOpen,
    t,
  ]);

  const handleToggleGyro = useCallback(async () => {
    if (!gyroEnabled) {
      const DevOrient = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (DevOrient && typeof DevOrient.requestPermission === 'function') {
        try {
          const res = await DevOrient.requestPermission();
          if (res !== 'granted') {
            showToast(t.toasts.gyroUnsupported);
            return;
          }
        } catch {
          showToast(t.toasts.gyroUnsupported);
          return;
        }
      }
      setGyroEnabled(true);
      showToast(t.toasts.gyroOn);
    } else {
      setGyroEnabled(false);
      showToast(t.toasts.gyroOff);
    }
  }, [gyroEnabled, showToast, t]);

  const handleExportAction = useCallback(
    async (fn: () => Promise<void>, label: string) => {
      setExportBusy(true);
      try {
        await fn();
        setExportOpen(false);
        showToast(t.toasts.exported(label));
      } catch {
        showToast(t.toasts.exportFailed);
      } finally {
        setExportBusy(false);
      }
    },
    [showToast, t]
  );

  const handleSaveProjectJson = useCallback(() => {
    const payload = serializeProject(project);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${(project.copy.title || 'parapane').replace(/\s+/g, '-')}.parapane.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
    showToast(t.toasts.projectSaved);
  }, [project, showToast, t]);

  const handleQuickExportPackPng = useCallback(
    async (packId: string, pureModeOverride?: boolean) => {
      const meta = SAMPLE_PACKS.find((p) => p.id === packId) ?? SAMPLE_PACKS[0];
      const presets = getSamplePackPreset(meta.id);
      const resolvedEntries = await Promise.all(
        ALL_LAYER_KEYS.map(async (k) => [k, await resolveProcessedSampleUrl(presets[k])] as const)
      );
      const resolvedMap = Object.fromEntries(resolvedEntries) as Record<LayerKey, string | null>;

      const packState: CardProjectState = {
        scene: meta.recommendedScene,
        template: meta.recommendedTemplate,
        coating: meta.recommendedCoating,
        samplePackId: meta.id,
        copy: locale === 'zh' ? { ...meta.copyZh } : { ...meta.copyEn },
        craft: {
          aspectRatio: meta.recommendedAspectRatio ?? '64:100',
          customWidthMm: meta.recommendedCustomWidthMm,
          customHeightMm: meta.recommendedCustomHeightMm,
          depth: 1.2,
          radius: 20,
          borderThick: 1.5,
          hole: false,
          grommet: 'silver',
          fx: meta.recommendedFx,
          livingMotion: false,
          pureMode: pureModeOverride ?? Boolean(meta.recommendedPureMode),
        },
        layers: {
          l1: { ...presetToLayerConfig('l1', presets.l1, locale), processedUrl: resolvedMap.l1 },
          l2: { ...presetToLayerConfig('l2', presets.l2, locale), processedUrl: resolvedMap.l2 },
          l3: { ...presetToLayerConfig('l3', presets.l3, locale), processedUrl: resolvedMap.l3 },
          l4: { ...presetToLayerConfig('l4', presets.l4, locale), processedUrl: resolvedMap.l4 },
        },
      };

      await handleExportAction(
        () => exportShareCardPNG(packState, 3),
        `3× ${locale === 'zh' ? meta.nameZh : meta.nameEn} PNG`
      );
    },
    [handleExportAction, locale]
  );

  const handleSelectFocusedLayer = useCallback(
    (layer: ExplodedLayerId | null) => {
      setFocusedLayer(layer);
      if (layer === null) {
        showToast(t.toasts.layerFocusAll);
      } else {
        const names: Record<ExplodedLayerId, string> = {
          l1: projectRef.current.layers.l1.customName?.trim() || t.layers.zTagL1,
          l2: projectRef.current.layers.l2.customName?.trim() || t.layers.zTagL2,
          l3: projectRef.current.layers.l3.customName?.trim() || t.layers.zTagL3,
          l4: projectRef.current.layers.l4.customName?.trim() || t.layers.zTagL4,
          l5: t.layers.zTagL5,
        };
        showToast(t.toasts.layerFocused(names[layer]));
      }
    },
    [projectRef, showToast, t]
  );

  // Mount programmatic bridge (window.__PARAPANE__) for external AI agents
  useEffect(() => {
    return mountParaPaneAgentBridge({
      version: '1.0.0',
      getState: () => projectRef.current,
      setLayerImage: (key, imageUrl, options) => {
        commitChange((prev) => ({
          ...prev,
          samplePackId: null,
          layers: {
            ...prev.layers,
            [key]: {
              ...prev.layers[key],
              visible: true,
              alphaMode: 'none',
              sourceUrl: imageUrl,
              processedUrl: imageUrl,
              ...options,
            },
          },
        }));
      },
      setCopy: handleUpdateCopy,
      setCraft: handleUpdateCraft,
      setCustomSvg: (behindSvg, frontSvg) => {
        commitChange((prev) => ({
          ...prev,
          customBehindSvg: behindSvg,
          customFrontSvg: frontSvg,
        }));
      },
      applySplitPlanMeta: handleApplySplitPlanMeta,
      loadProjectJson: (rawJson) => {
        const parsed = deserializeProject(rawJson);
        if (!parsed.ok) return { ok: false, error: parsed.error };
        commitChange(() => parsed.project);
        return { ok: true };
      },
    });
  }, [commitChange, handleApplySplitPlanMeta, handleUpdateCopy, handleUpdateCraft, projectRef]);

  const handleCopyShareLink = useCallback(() => {
    const packId = projectRef.current.samplePackId;
    if (!packId) return;
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('pack', packId);
    if (projectRef.current.craft.pureMode) {
      url.searchParams.set('pure', '1');
    }
    const href = url.toString();
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(href).then(() => showToast(t.toasts.shareLinkCopied));
    } else {
      window.prompt(t.actions.copyShareLink, href);
    }
  }, [projectRef, showToast, t]);

  const renderInspectorTab = (tab: InspectorTab) => {
    switch (tab) {
      case 'ai':
        return (
          <Suspense fallback={null}>
            <AiSplitPanel
              t={t}
              aspectRatio={project.craft.aspectRatio}
              customWidthMm={project.craft.customWidthMm}
              customHeightMm={project.craft.customHeightMm}
              currentHeroUrl={project.layers.l3.processedUrl ?? project.layers.l3.sourceUrl}
              profile={relayProfile}
              onUpdateProfile={(patch) => setRelayProfile((prev) => ({ ...prev, ...patch }))}
              onReplaceProfile={setRelayProfile}
              onApplyGeneratedLayer={handleApplyGeneratedLayer}
              onApplySplitPlanMeta={handleApplySplitPlanMeta}
              onNotify={showToast}
            />
          </Suspense>
        );
      case 'layers':
        return (
          <LayersTab
            t={t}
            locale={locale}
            samplePackId={project.samplePackId}
            layers={project.layers}
            exploded={exploded}
            focusedLayer={focusedLayer}
            onSelectSamplePack={handleSelectSamplePack}
            onCopyShareLink={handleCopyShareLink}
            onSelectFocusedLayer={handleSelectFocusedLayer}
            onTriggerBatchUpload={() => batchFileInputRef.current?.click()}
            onTriggerLayerUpload={(key) => {
              uploadTargetLayerRef.current = key;
              singleFileInputRef.current?.click();
            }}
            onUpdateLayer={handleUpdateLayer}
            onSwapLayers={handleSwapLayers}
            onClearLayer={handleClearLayer}
            onResetLayer={handleResetLayer}
            onSaveLayerToVault={(key) => {
              void library.handleSaveLayerToVault(key);
            }}
          />
        );
      case 'templates':
        return (
          <TemplatesTab
            t={t}
            template={project.template}
            copy={project.copy}
            craft={project.craft}
            pureMode={Boolean(project.craft.pureMode)}
            customBehindSvg={project.customBehindSvg}
            customFrontSvg={project.customFrontSvg}
            onSelectTemplate={handleSelectTemplate}
            onUpdateCustomSvg={handleUpdateCustomSvg}
            onExitPureMode={handleTogglePureMode}
            onNotify={showToast}
          />
        );
      case 'text':
        return (
          <CopyTab
            t={t}
            locale={locale}
            copy={project.copy}
            pureMode={Boolean(project.craft.pureMode)}
            onUpdateCopy={handleUpdateCopy}
            onFillTemplateCopy={handleFillTemplateCopy}
            onExitPureMode={handleTogglePureMode}
          />
        );
      case 'optical':
        return (
          <OpticalTab
            t={t}
            coating={project.coating}
            pureMode={Boolean(project.craft.pureMode)}
            onSelectCoating={handleSelectCoating}
            onExitPureMode={handleTogglePureMode}
          />
        );
      case 'craft':
        return (
          <CraftTab
            t={t}
            craft={project.craft}
            gyroEnabled={gyroEnabled}
            showSafeZone={showSafeZone}
            onUpdateCraft={handleUpdateCraft}
            onToggleGyro={handleToggleGyro}
            onToggleSafeZone={() => setShowSafeZone((prev) => !prev)}
            onApplyWallpaperWorkflow={(ratio, fitOnly) => {
              void handleApplyWallpaperWorkflow(ratio, fitOnly);
            }}
            onOpenWallpaperExport={() => {
              setMobileTab(null);
              setExportInitialTab('wallpaper');
              setExportOpen(true);
            }}
          />
        );
    }
  };

  return (
    <div className="w-full h-dvh flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
      <TopBar
        t={t}
        locale={locale}
        scene={project.scene}
        exploded={exploded}
        pureMode={Boolean(project.craft.pureMode)}
        canUndo={canUndo}
        canRedo={canRedo}
        savedCardCount={library.savedCards.length}
        activeCardTitle={project.copy.title}
        onOpenLibrary={() => {
          setMobileTab(null);
          setShowcaseOpen(false);
          setLibraryOpen(true);
        }}
        onOpenShowcase={() => {
          setMobileTab(null);
          setLibraryOpen(false);
          setShowcaseOpen(true);
        }}
        onQuickSave={() => {
          void library.handleSaveCurrentCard(false);
        }}
        onQuickExportPng={() => {
          void handleExportAction(
            () => exportShareCardPNG(project, 3),
            `3× ${t.exportModal.shareTitle}`
          );
        }}
        onCycleScene={handleCycleScene}
        onToggleExploded={() => {
          setExploded((prev) => {
            const next = !prev;
            if (!next) setFocusedLayer(null);
            showToast(next ? t.toasts.explodedOn : t.toasts.explodedOff);
            return next;
          });
        }}
        onTogglePureMode={handleTogglePureMode}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onToggleLocale={() => setLocale((prev) => (prev === 'zh' ? 'en' : 'zh'))}
        onOpenExport={() => {
          setMobileTab(null);
          setExportInitialTab(isWallpaperAspect(project.craft.aspectRatio) ? 'wallpaper' : 'card');
          setExportOpen(true);
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full apple-glass-panel text-slate-900 dark:text-slate-100 text-xs font-medium pointer-events-none whitespace-nowrap transition-[top] duration-200 ${
            exploded ? 'top-[118px]' : 'top-[68px]'
          }`}
        >
          {toast}
        </div>
      )}

      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <AcrylicCardStage
          t={t}
          locale={locale}
          state={project}
          exploded={exploded}
          showSafeZone={showSafeZone}
          focusedLayer={focusedLayer}
          gyroEnabled={gyroEnabled}
          mobileSheetOpen={Boolean(mobileTab)}
          resetSignal={resetSignal}
          onSelectScene={handleSelectScene}
          onSelectFocusedLayer={handleSelectFocusedLayer}
          onResetView={() => {
            setResetSignal((n) => n + 1);
            showToast(t.toasts.viewReset);
          }}
          onDropFiles={handleBatchFiles}
          onTriggerBatchUpload={() => batchFileInputRef.current?.click()}
          onLoadDefaultSample={() => void handleSelectSamplePack('gpt-girl')}
          onBackdropClick={() => setMobileTab(null)}
        />

        <aside
          aria-label="Studio Inspector"
          className="hidden lg:flex flex-col w-[388px] shrink-0 apple-glass-panel border-y-0 border-r-0 z-30"
        >
          <div className="p-2.5 border-b border-slate-900/8 dark:border-white/10 shrink-0">
            <div
              role="tablist"
              aria-label="Inspector sections"
              className="grid grid-cols-6 gap-1 p-1 rounded-[16px] apple-segmented"
            >
              {DOCK_TABS.map(({ id, icon: Icon }) => {
                const active = desktopTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDesktopTab(id)}
                    className={`py-2 px-1 rounded-[12px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'apple-segmented-active font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.tabs[id]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
            {renderInspectorTab(desktopTab)}
          </div>
        </aside>
      </div>

      {mobileTab && (
        <section
          aria-label={t.tabs[mobileTab]}
          className="lg:hidden fixed bottom-[76px] left-3 right-3 z-40 max-w-[460px] mx-auto rounded-[24px] apple-bottom-solid overflow-hidden"
        >
          <div className="px-4 py-2.5 flex items-center justify-between border-b border-slate-900/8 dark:border-white/10">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.tabs[mobileTab]}
            </span>
            <button
              type="button"
              onClick={() => setMobileTab(null)}
              aria-label={t.actions.close}
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="p-4 max-h-[42vh] overflow-y-auto no-scrollbar">
            {renderInspectorTab(mobileTab)}
          </div>
        </section>
      )}

      <nav
        aria-label="Mobile studio tools"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 max-w-[440px] mx-auto"
      >
        <div className="rounded-[24px] p-1 grid grid-cols-6 gap-1 apple-bottom-solid">
          {DOCK_TABS.map(({ id, icon: Icon }) => {
            const active = mobileTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setMobileTab((prev) => (prev === id ? null : id))}
                className={`py-1.5 rounded-[18px] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'apple-glass-prominent'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.tabs[id]}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <Suspense fallback={null}>
        {showcaseOpen && (
          <ShowcaseGalleryModal
            open={showcaseOpen}
            t={t}
            locale={locale}
            activePackId={project.samplePackId}
            onClose={() => setShowcaseOpen(false)}
            onQuickExportPackPng={(packId, pureMode) => {
              void handleQuickExportPackPng(packId, pureMode);
            }}
            onSelectPack={(packId) => {
              void handleSelectSamplePack(packId);
            }}
          />
        )}

        {libraryOpen && (
          <ResourceManagerDrawer
            open={libraryOpen}
            t={t}
            cards={library.savedCards}
            assets={library.vaultAssets}
            activeCardId={library.activeCardId}
            activeCardTitle={project.copy.title}
            saving={library.savingCard}
            onClose={() => setLibraryOpen(false)}
            onSaveCurrentCard={(saveAsNew) => {
              void library.handleSaveCurrentCard(saveAsNew);
            }}
            onNewBlankCard={library.handleNewBlankCard}
            onOpenCard={(record) => {
              void library.handleOpenSavedCard(record);
            }}
            onDuplicateCard={(record) => {
              void library.handleDuplicateSavedCard(record);
            }}
            onRenameCard={(id, nextName) => {
              void library.handleRenameSavedCard(id, nextName);
            }}
            onDeleteCard={(id) => {
              void library.handleDeleteSavedCard(id);
            }}
            onExportSingleCard={library.handleExportSingleSavedCard}
            onExportWorkspaceBackup={library.handleExportWorkspaceBackup}
            onImportWorkspaceFile={(file) => {
              void library.handleImportWorkspaceFile(file);
            }}
            onUploadVaultFiles={(files, category) => {
              void library.handleUploadVaultFiles(files, category);
            }}
            onCollectCurrentLayers={() => {
              void library.handleCollectCurrentLayers();
            }}
            onApplyAssetToLayer={(asset, target) => {
              void library.handleApplyAssetToLayer(asset, target);
            }}
            onApplySvgAsset={library.handleApplySvgAsset}
            onDeleteAsset={(id) => {
              void library.handleDeleteVaultAsset(id);
            }}
          />
        )}

        {exportOpen && (
          <ExportModal
            open={exportOpen}
            busy={exportBusy}
            t={t}
            activeAspectRatio={project.craft.aspectRatio}
            initialTab={exportInitialTab}
            exportProgress={exportProgress}
            onClose={() => setExportOpen(false)}
            onCancelExport={() => exportAbortRef.current?.abort()}
            onExportSharePng={(scale) =>
              handleExportAction(
                () => exportShareCardPNG(project, scale),
                `${scale}× ${t.exportModal.shareTitle}`
              )
            }
            onCopySharePng={(scale) => {
              setExportBusy(true);
              void copyCardPNGToClipboard(project, scale, 'share')
                .then((res) => {
                  showToast(
                    res === 'copied'
                      ? t.toasts.copiedPng
                      : t.toasts.exported(`${scale}× ${t.exportModal.shareTitle}`)
                  );
                })
                .catch(() => {
                  showToast(t.toasts.exportFailed);
                })
                .finally(() => {
                  setExportBusy(false);
                });
            }}
            onExportTransparent={(scale) =>
              handleExportAction(
                () => exportTransparentPNG(project, scale),
                `${scale}× ${t.exportModal.transparentTitle}`
              )
            }
            onExportPrintDieCut={(scale) =>
              handleExportAction(
                () => exportPrintDieCutPNG(project, scale),
                `${scale}× ${t.exportModal.printTitle}`
              )
            }
            onExportDieCutSvg={() =>
              handleExportAction(
                async () => exportDieCutVectorSVG(project),
                t.exportModal.vectorSvgBtn
              )
            }
            onExportGalleryScene={(scale) =>
              handleExportAction(
                () => exportGalleryScenePNG(project, scale),
                `${scale}× ${t.exportModal.sceneTitle}`
              )
            }
            onExportLayersPng={() => {
              setExportBusy(true);
              void exportIndividualLayersPNG(project)
                .then((count) => {
                  if (count > 0) showToast(t.toasts.layersExported(count));
                  else showToast(t.toasts.noLayersToExport);
                })
                .catch(() => {
                  showToast(t.toasts.exportFailed);
                })
                .finally(() => {
                  setExportBusy(false);
                });
            }}
            onExportWallpaperEngine={(target) => {
              setExportBusy(true);
              setExportProgress({ label: t.exportModal.weTitle, pct: 5 });
              void import('./utils/wallpaperExporter')
                .then(({ exportWallpaperEnginePackage }) =>
                  exportWallpaperEnginePackage(project, target, (pct) => {
                    setExportProgress({ label: t.exportModal.weTitle, pct });
                  })
                )
                .then(() => {
                  setExportOpen(false);
                  showToast(t.toasts.weExported);
                })
                .catch(() => {
                  showToast(t.toasts.exportFailed);
                })
                .finally(() => {
                  setExportBusy(false);
                  setExportProgress(null);
                });
            }}
            onExportLoopingVideo={(target, durationSec) => {
              const controller = new AbortController();
              exportAbortRef.current = controller;
              setExportBusy(true);
              setExportProgress({ label: t.exportModal.videoTitle, pct: 2 });
              void import('./utils/wallpaperExporter')
                .then(({ exportLoopingVideoWallpaper }) =>
                  exportLoopingVideoWallpaper(
                    project,
                    target,
                    durationSec,
                    (pct) => {
                      setExportProgress({ label: t.exportModal.videoTitle, pct });
                    },
                    controller.signal
                  )
                )
                .then(({ ext }) => {
                  setExportOpen(false);
                  showToast(t.toasts.videoExported(ext));
                })
                .catch((err) => {
                  if (err instanceof DOMException && err.name === 'AbortError') {
                    showToast(t.toasts.videoCancelled);
                  } else {
                    showToast(t.toasts.exportFailed);
                  }
                })
                .finally(() => {
                  exportAbortRef.current = null;
                  setExportBusy(false);
                  setExportProgress(null);
                });
            }}
            onExportLockDepthPng={(target) =>
              handleExportAction(
                async () => {
                  const { exportFullBleedWallpaperPNG } = await import('./utils/wallpaperExporter');
                  return exportFullBleedWallpaperPNG(project, target, true);
                },
                t.exportModal.lockDepthTitle
              )
            }
            onSaveProjectJson={handleSaveProjectJson}
            onTriggerImportProject={() => projectFileInputRef.current?.click()}
          />
        )}
      </Suspense>

      <input
        ref={singleFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) {
            const key = uploadTargetLayerRef.current;
            await loadFileIntoLayer(file, key);
            const names: Record<LayerKey, string> = {
              l1: t.layers.l1Name,
              l2: t.layers.l2Name,
              l3: t.layers.l3Name,
              l4: t.layers.l4Name,
            };
            showToast(t.toasts.loadedLayer(names[key]));
          }
          e.target.value = '';
        }}
      />
      <input
        ref={batchFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={async (e) => {
          if (e.target.files?.length) {
            await handleBatchFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />
      <input
        ref={projectFileInputRef}
        type="file"
        accept=".json,.parapane.json,application/json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) {
            const ok = await handleImportProjectFile(file);
            if (ok) setExportOpen(false);
          }
          e.target.value = '';
        }}
      />
    </div>
  );
}
