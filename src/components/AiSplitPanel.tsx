import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  FileJson2,
  FileText,
  FileUp,
  ImagePlus,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  StopCircle,
  Wand2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { Translations } from '../i18n/translations';
import type {
  AspectRatioId,
  LayerKey,
  ParaPaneSplitPlan,
  RelayApiProfile,
  RelayProtocol,
  SplitLayerPlanItem,
  SplitPresetId,
} from '../types/card';
import {
  buildBanana3LayerPrompts,
  exportBanana3PromptsMarkdown,
  generateLayerViaRelay,
  normalizeSourceImageForRelay,
  parseRelayProfileJson,
  parseSplitPlanJson,
  planLayersAutonomouslyViaRelay,
  RelayRateLimitError,
  serializeRelayTemplateJson,
  serializeSplitPlanJson,
  testRelayConnection,
  validateRelayBaseUrl,
} from '../utils/relayImageApi';

export type LayerGenStatus = 'idle' | 'generating' | 'done' | 'error';

interface AiSplitPanelProps {
  t: Translations;
  aspectRatio: AspectRatioId;
  customWidthMm?: number;
  customHeightMm?: number;
  currentHeroUrl: string | null;
  profile: RelayApiProfile;
  onUpdateProfile: (patch: Partial<RelayApiProfile>) => void;
  onReplaceProfile: (profile: RelayApiProfile) => void;
  onApplyGeneratedLayer: (
    key: LayerKey,
    rawUrl: string,
    processedUrl: string,
    fileName: string,
    zOffset?: number
  ) => void;
  onApplySplitPlanMeta?: (plan: ParaPaneSplitPlan) => void;
  onNotify: (msg: string) => void;
}

const ALL_KEYS: LayerKey[] = ['l1', 'l2', 'l3', 'l4'];

export function AiSplitPanel({
  t,
  aspectRatio,
  customWidthMm,
  customHeightMm,
  currentHeroUrl,
  profile,
  onUpdateProfile,
  onReplaceProfile,
  onApplyGeneratedLayer,
  onApplySplitPlanMeta,
  onNotify,
}: AiSplitPanelProps) {
  const [showKey, setShowKey] = useState(false);
  const [plannerOpen, setPlannerOpen] = useState(() =>
    Boolean(profile.plannerBaseUrl || profile.plannerModel)
  );
  const [testingConn, setTestingConn] = useState(false);
  const [connResult, setConnResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState<string>('');
  const [seedMode, setSeedMode] = useState<SplitPresetId>('freeform');
  const [creativeDirection, setCreativeDirection] = useState('');
  const [creativeConcept, setCreativeConcept] = useState('');
  const [layerSpecs, setLayerSpecs] = useState<SplitLayerPlanItem[]>(() =>
    buildBanana3LayerPrompts('freeform', aspectRatio, '', customWidthMm, customHeightMm)
  );
  const [expandedSpecKey, setExpandedSpecKey] = useState<LayerKey | null>(null);
  const [selectedLayers, setSelectedLayers] = useState<Record<LayerKey, boolean>>({
    l1: true,
    l2: true,
    l3: true,
    l4: true,
  });
  const [statuses, setStatuses] = useState<Record<LayerKey, LayerGenStatus>>({
    l1: 'idle',
    l2: 'idle',
    l3: 'idle',
    l4: 'idle',
  });
  const [errors, setErrors] = useState<Partial<Record<LayerKey, string>>>({});
  const [planning, setPlanning] = useState(false);
  const [running, setRunning] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const configInputRef = useRef<HTMLInputElement>(null);
  const planInputRef = useRef<HTMLInputElement>(null);
  const sourceInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const urlValidation = profile.baseUrl.trim() ? validateRelayBaseUrl(profile.baseUrl) : null;

  const handleApplySeed = (mode: SplitPresetId) => {
    setSeedMode(mode);
    setCreativeConcept('');
    setLayerSpecs(
      buildBanana3LayerPrompts(mode, aspectRatio, creativeDirection, customWidthMm, customHeightMm)
    );
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnResult(null);
    const res = await testRelayConnection(profile);
    setTestingConn(false);
    setConnResult(res.ok ? { ok: true, msg: res.detail } : { ok: false, msg: res.error });
  };

  const handleUpdateLayerSpec = (key: LayerKey, patch: Partial<SplitLayerPlanItem>) => {
    setLayerSpecs((prev) =>
      prev.map((item) => (item.layerKey === key ? { ...item, ...patch } : item))
    );
  };

  const handleImportConfigFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseRelayProfileJson(text);
      if (!parsed.ok) {
        setBannerError(t.aiSplit.importInvalid(parsed.error));
        return;
      }
      setBannerError(null);
      onReplaceProfile(parsed.profile);
      onNotify(t.aiSplit.importSuccess(parsed.profile.name));
    } catch {
      setBannerError(t.aiSplit.importInvalid('Failed to read file'));
    }
  };

  const handleImportPlanFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseSplitPlanJson(text);
      if (!parsed.ok) {
        setBannerError(t.aiSplit.importInvalid(parsed.error));
        return;
      }
      setBannerError(null);
      setLayerSpecs(parsed.plan.layers);
      setCreativeConcept(parsed.plan.creativeConcept ?? '');
      onApplySplitPlanMeta?.(parsed.plan);
      onNotify(t.aiSplit.planLoaded);
    } catch {
      setBannerError(t.aiSplit.importInvalid('Failed to read plan file'));
    }
  };

  const handleExportPlanJson = () => {
    const json = serializeSplitPlanJson(layerSpecs, creativeConcept);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parapane-split-plan.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify(t.aiSplit.planExported);
  };

  const handleDownloadTemplate = () => {
    const json = serializeRelayTemplateJson(profile.protocol);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parapane-api-config.example.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify(t.aiSplit.templateDownloaded);
  };

  const handleExportPromptsMd = () => {
    const md = exportBanana3PromptsMarkdown(
      layerSpecs,
      aspectRatio,
      creativeDirection,
      customWidthMm,
      customHeightMm
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parapane-split-prompts.md';
    a.click();
    URL.revokeObjectURL(url);
    onNotify(t.aiSplit.promptsExported);
  };

  const handlePickSourceFile = async (file: File) => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    setSourcePreviewUrl(dataUrl);
    setSourceName(file.name);
    setBannerError(null);
  };

  const handleUseCurrentHero = () => {
    if (!currentHeroUrl) return;
    setSourcePreviewUrl(currentHeroUrl);
    setSourceName('current-l3-hero.png');
    setBannerError(null);
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunning(false);
    setPlanning(false);
  };

  const handleAutonomousPlan = async () => {
    setBannerError(null);
    const checkUrl = validateRelayBaseUrl(profile.baseUrl);
    if (!checkUrl.ok) {
      setBannerError(t.aiSplit.missingBaseUrl);
      return;
    }
    if (!sourcePreviewUrl) {
      setBannerError(t.aiSplit.missingSource);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setPlanning(true);
    try {
      const normalizedSource = await normalizeSourceImageForRelay(sourcePreviewUrl, 1024);
      const plan = await planLayersAutonomouslyViaRelay(
        profile,
        normalizedSource,
        aspectRatio,
        creativeDirection,
        controller.signal,
        customWidthMm,
        customHeightMm
      );
      setLayerSpecs(plan.layers);
      setCreativeConcept(plan.creativeConcept ?? '');
      setExpandedSpecKey('l2');
      onApplySplitPlanMeta?.(plan);
      onNotify(t.aiSplit.planGenerated);
    } catch (err) {
      if (!controller.signal.aborted) {
        setBannerError(err instanceof Error ? err.message : 'Autonomous planning failed');
      }
    } finally {
      abortRef.current = null;
      setPlanning(false);
    }
  };

  const handleRunGeneration = async (onlyKey?: LayerKey) => {
    setBannerError(null);

    const checkUrl = validateRelayBaseUrl(profile.baseUrl);
    if (!checkUrl.ok) {
      setBannerError(t.aiSplit.missingBaseUrl);
      return;
    }
    if (!sourcePreviewUrl) {
      setBannerError(t.aiSplit.missingSource);
      return;
    }

    const keysToRun = onlyKey ? [onlyKey] : ALL_KEYS.filter((k) => selectedLayers[k]);
    if (keysToRun.length === 0) {
      setBannerError(t.aiSplit.selectAtLeastOne);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);

    try {
      const normalizedSource = await normalizeSourceImageForRelay(sourcePreviewUrl, 1024);
      const specMap = new Map(layerSpecs.map((s) => [s.layerKey, s]));

      setStatuses((prev) => {
        const next = { ...prev };
        for (const k of keysToRun) next[k] = 'idle';
        return next;
      });
      setErrors((prev) => {
        const next = { ...prev };
        for (const k of keysToRun) delete next[k];
        return next;
      });

      let rateLimited = false;
      let successCount = 0;

      for (let i = 0; i < keysToRun.length; i += 2) {
        if (controller.signal.aborted || rateLimited) break;
        const batch = keysToRun.slice(i, i + 2);

        await Promise.all(
          batch.map(async (key) => {
            const spec = specMap.get(key);
            if (!spec) return;
            setStatuses((prev) => ({ ...prev, [key]: 'generating' }));
            try {
              const res = await generateLayerViaRelay(
                profile,
                normalizedSource,
                spec,
                aspectRatio,
                controller.signal,
                customWidthMm,
                customHeightMm
              );
              onApplyGeneratedLayer(
                key,
                res.rawUrl,
                res.processedUrl,
                `ai-${key}.png`,
                spec.zOffset
              );
              setStatuses((prev) => ({ ...prev, [key]: 'done' }));
              successCount++;
            } catch (err) {
              if (controller.signal.aborted) {
                setStatuses((prev) => ({ ...prev, [key]: 'idle' }));
                return;
              }
              const msg = err instanceof Error ? err.message : 'Generation failed';
              setStatuses((prev) => ({ ...prev, [key]: 'error' }));
              setErrors((prev) => ({ ...prev, [key]: msg }));
              if (err instanceof RelayRateLimitError) {
                rateLimited = true;
                setBannerError(t.aiSplit.rateLimitStopped);
              }
            }
          })
        );
      }

      if (successCount > 0 && !controller.signal.aborted) {
        onNotify(t.aiSplit.generatedSuccess(successCount));
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setBannerError(err instanceof Error ? err.message : 'Failed to prepare source image');
      }
    } finally {
      abortRef.current = null;
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Section 1: Unlocked Custom API Profile (Zero Vendor Lock-in) */}
      <section className="rounded-[18px] apple-glass-card p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.aiSplit.relayTitle}
            </h3>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
              {t.aiSplit.relaySubtitle}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => configInputRef.current?.click()}
              className="h-7 px-2.5 rounded-full apple-glass-pill text-[10.5px] font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer"
            >
              <FileUp className="w-3 h-3" aria-hidden="true" />
              <span>{t.aiSplit.importJson}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              title={t.aiSplit.downloadTemplate}
              aria-label={t.aiSplit.downloadTemplate}
              className="h-7 w-7 rounded-full apple-glass-pill text-slate-600 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Protocol (Includes Universal Custom JSON Endpoint) */}
        <label className="block space-y-1">
          <span className="block text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
            {t.aiSplit.protocolLabel}
          </span>
          <select
            value={profile.protocol}
            onChange={(e) => onUpdateProfile({ protocol: e.target.value as RelayProtocol })}
            className="w-full h-8 px-2.5 rounded-[12px] apple-input text-xs text-slate-800 dark:text-slate-100"
          >
            <option value="openai-chat">{t.aiSplit.protoOpenAiChat}</option>
            <option value="gemini-native">{t.aiSplit.protoGemini}</option>
            <option value="openai-images">{t.aiSplit.protoOpenAiImages}</option>
            <option value="custom-json">{t.aiSplit.protoCustomJson}</option>
          </select>
        </label>

        {/* Base URL / Full Endpoint */}
        <label className="block space-y-1">
          <span className="block text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
            {t.aiSplit.baseUrlLabel}
          </span>
          <input
            type="url"
            value={profile.baseUrl}
            onChange={(e) => onUpdateProfile({ baseUrl: e.target.value })}
            placeholder={
              profile.protocol === 'custom-json'
                ? 'https://your-gateway.example.com/api/split'
                : 'https://your-relay.example.com'
            }
            className="w-full h-8 px-2.5 rounded-[12px] apple-input text-xs font-mono-code text-slate-800 dark:text-slate-100"
          />
          {urlValidation && !urlValidation.ok && (
            <p className="text-[10.5px] text-rose-600 dark:text-rose-400">{urlValidation.error}</p>
          )}
        </label>

        {/* Freeform Model ID (Zero Forced Defaults) */}
        <label className="block space-y-1">
          <span className="block text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
            {t.aiSplit.modelLabel}
          </span>
          <input
            type="text"
            value={profile.model}
            onChange={(e) => onUpdateProfile({ model: e.target.value })}
            placeholder={t.aiSplit.modelPlaceholder}
            className="w-full h-8 px-2.5 rounded-[12px] apple-input text-xs font-mono-code text-slate-800 dark:text-slate-100"
          />
        </label>

        {/* API Token (Optional for Local Proxies, In-Memory Only) */}
        <label className="block space-y-1">
          <span className="block text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
            {t.aiSplit.tokenLabel}
          </span>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={profile.apiKey}
              onChange={(e) => onUpdateProfile({ apiKey: e.target.value })}
              autoComplete="off"
              spellCheck={false}
              placeholder={t.aiSplit.tokenPlaceholder}
              className="w-full h-8 pl-2.5 pr-8 rounded-[12px] apple-input text-xs font-mono-code text-slate-800 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? t.actions.hide : t.actions.show}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </label>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 text-[10.5px] text-emerald-700 dark:text-emerald-300/90 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.aiSplit.savedNonSecretHint}</span>
          </div>
          <button
            type="button"
            disabled={testingConn || !profile.baseUrl.trim()}
            onClick={() => void handleTestConnection()}
            className="shrink-0 h-7 px-2.5 rounded-full apple-glass-pill text-[10.5px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-45"
          >
            {testingConn ? t.aiSplit.testingConnectionBtn : t.aiSplit.testConnectionBtn}
          </button>
        </div>

        {connResult && (
          <div
            role="status"
            className={`px-2.5 py-1.5 rounded-[10px] text-[10.5px] font-mono-code truncate ${
              connResult.ok
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
            }`}
          >
            {connResult.msg}
          </div>
        )}

        {/* Optional Separate Reasoning Planner Model (e.g. DeepSeek + Banana3) */}
        <div className="pt-1 border-t border-slate-900/8 dark:border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => setPlannerOpen((v) => !v)}
            aria-expanded={plannerOpen}
            className="w-full flex items-center justify-between gap-2 text-[10.5px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <span className="truncate">{t.aiSplit.plannerOptionalTitle}</span>
            {plannerOpen ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>

          {plannerOpen && (
            <div className="space-y-2 pt-1">
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                {t.aiSplit.plannerHint}
              </p>
              <select
                value={profile.plannerProtocol ?? 'openai-chat'}
                onChange={(e) =>
                  onUpdateProfile({
                    plannerProtocol: e.target.value as Exclude<RelayProtocol, 'openai-images'>,
                  })
                }
                aria-label={t.aiSplit.protocolLabel}
                className="w-full h-7.5 px-2.5 rounded-[10px] apple-input text-[11px] text-slate-800 dark:text-slate-100"
              >
                <option value="openai-chat">{t.aiSplit.protoOpenAiChat}</option>
                <option value="gemini-native">{t.aiSplit.protoGemini}</option>
                <option value="custom-json">{t.aiSplit.protoCustomJson}</option>
              </select>
              <input
                type="url"
                value={profile.plannerBaseUrl ?? ''}
                onChange={(e) => onUpdateProfile({ plannerBaseUrl: e.target.value })}
                placeholder={t.aiSplit.plannerBaseUrlLabel}
                className="w-full h-7.5 px-2.5 rounded-[10px] apple-input text-[11px] font-mono-code text-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                value={profile.plannerModel ?? ''}
                onChange={(e) => onUpdateProfile({ plannerModel: e.target.value })}
                placeholder={t.aiSplit.plannerModelLabel}
                className="w-full h-7.5 px-2.5 rounded-[10px] apple-input text-[11px] font-mono-code text-slate-800 dark:text-slate-100"
              />
              <input
                type="password"
                value={profile.plannerApiKey ?? ''}
                onChange={(e) => onUpdateProfile({ plannerApiKey: e.target.value })}
                autoComplete="off"
                placeholder={t.aiSplit.plannerTokenLabel}
                className="w-full h-7.5 px-2.5 rounded-[10px] apple-input text-[11px] font-mono-code text-slate-800 dark:text-slate-100"
              />
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Open AI Autonomous Decomposition Studio */}
      <section className="rounded-[18px] apple-glass-card p-3.5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.aiSplit.pipelineTitle}
            </h3>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
              {t.aiSplit.pipelineSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => planInputRef.current?.click()}
              title={t.aiSplit.importPlanBtn}
              className="h-7 px-2.5 rounded-full apple-glass-pill text-[10px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <FileJson2 className="w-3 h-3" aria-hidden="true" />
              <span>{t.aiSplit.importPlanBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleExportPlanJson}
              title={t.aiSplit.exportPlanBtn}
              aria-label={t.aiSplit.exportPlanBtn}
              className="h-7 w-7 rounded-full apple-glass-pill text-slate-600 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Source Image Picker */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => sourceInputRef.current?.click()}
            className="w-14 h-14 rounded-[14px] border border-dashed border-slate-900/20 dark:border-white/20 checker-bg shrink-0 overflow-hidden flex items-center justify-center hover:border-[var(--apple-accent)] transition-colors cursor-pointer"
            aria-label={t.aiSplit.uploadSource}
          >
            {sourcePreviewUrl ? (
              <img src={sourcePreviewUrl} alt="Source" className="w-full h-full object-contain" />
            ) : (
              <ImagePlus className="w-5 h-5 text-slate-400" aria-hidden="true" />
            )}
          </button>
          <div className="flex-1 min-w-0 space-y-1.5">
            <p className="text-[11px] font-medium text-slate-800 dark:text-slate-100 truncate">
              {sourceName || t.aiSplit.noSourceYet}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => sourceInputRef.current?.click()}
                className="h-7 px-3 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                {t.aiSplit.uploadSource}
              </button>
              {currentHeroUrl && (
                <button
                  type="button"
                  onClick={handleUseCurrentHero}
                  className="h-7 px-3 rounded-full apple-glass-tinted text-[11px] font-medium cursor-pointer"
                >
                  {t.aiSplit.useCurrentHero}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Freeform Creative Direction */}
        <label className="block space-y-1">
          <span className="block text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
            {t.aiSplit.directionLabel}
          </span>
          <textarea
            rows={2}
            value={creativeDirection}
            onChange={(e) => setCreativeDirection(e.target.value)}
            placeholder={t.aiSplit.directionPlaceholder}
            className="w-full px-2.5 py-1.5 rounded-[12px] apple-input text-xs text-slate-800 dark:text-slate-100 resize-none"
          />
        </label>

        {/* Autonomous AI Planner Button + Optional Editable Starting Seeds */}
        <div className="space-y-2">
          <button
            type="button"
            disabled={planning || running}
            onClick={handleAutonomousPlan}
            className="w-full h-8 rounded-full apple-glass-tinted text-[11.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {planning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <BrainCircuit className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{planning ? t.aiSplit.planningBtn : t.aiSplit.planBtn}</span>
          </button>

          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
              {t.aiSplit.seedLabel}
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'freeform', label: t.aiSplit.seedFreeform },
                  { id: 'acrylic-popout', label: t.aiSplit.seedPopout },
                  { id: 'scene-25d', label: t.aiSplit.seedScene25d },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleApplySeed(item.id)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer ${
                    seedMode === item.id
                      ? 'apple-glass-tinted'
                      : 'apple-glass-pill text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Creative Concept Note */}
        {creativeConcept && (
          <div className="rounded-lg bg-sky-500/8 border border-sky-500/20 px-2.5 py-1.5 text-[10.5px] text-slate-700 dark:text-slate-200 leading-snug">
            {creativeConcept}
          </div>
        )}

        {/* Expandable 100% Editable Per-Layer Blueprints (L1 - L4) */}
        <div className="space-y-1.5">
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            {t.aiSplit.editPromptLabel}
          </p>
          {layerSpecs.map((spec) => {
            const key = spec.layerKey;
            const st = statuses[key];
            const err = errors[key];
            const isExpanded = expandedSpecKey === key;
            return (
              <div
                key={key}
                className="rounded-[12px] apple-glass-card overflow-hidden"
              >
                <div className="flex items-center justify-between gap-1.5 px-2 py-1.5">
                  <label className="flex items-center gap-1.5 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedLayers[key]}
                      disabled={running}
                      onChange={(e) =>
                        setSelectedLayers((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="rounded accent-[#1F356B]"
                    />
                    <span className="font-mono-code text-[10px] font-semibold uppercase text-[#1F356B] dark:text-sky-300">
                      {key}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setExpandedSpecKey(isExpanded ? null : key)}
                    className="flex-1 min-w-0 text-left text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate cursor-pointer"
                  >
                    {spec.role}
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    {st === 'generating' && (
                      <Loader2 className="w-3.5 h-3.5 text-[#1F356B] dark:text-sky-300 animate-spin" />
                    )}
                    {st === 'done' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {st === 'error' && (
                      <span title={err}>
                        <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={running || planning}
                      onClick={() => handleRunGeneration(key)}
                      aria-label={`Run ${key.toUpperCase()}`}
                      title={`Run ${key.toUpperCase()}`}
                      className="w-6 h-6 rounded flex items-center justify-center text-slate-500 hover:text-[#1F356B] dark:text-slate-400 dark:hover:text-sky-300 hover:bg-slate-900/5 cursor-pointer disabled:opacity-40"
                    >
                      <Play className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedSpecKey(isExpanded ? null : key)}
                      aria-expanded={isExpanded}
                      aria-label={`Edit ${key.toUpperCase()} prompt`}
                      className="w-6 h-6 rounded flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-2.5 pb-2.5 pt-2 border-t border-slate-900/8 dark:border-white/10 space-y-1.5">
                    <input
                      type="text"
                      value={spec.role}
                      onChange={(e) => handleUpdateLayerSpec(key, { role: e.target.value })}
                      placeholder={t.aiSplit.rolePlaceholder}
                      className="w-full h-7 px-2.5 rounded-[10px] apple-input text-[11px] font-medium text-slate-800 dark:text-slate-100"
                    />
                    {spec.rationale && (
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                        {spec.rationale}
                      </p>
                    )}
                    <textarea
                      rows={4}
                      value={spec.prompt}
                      onChange={(e) => handleUpdateLayerSpec(key, { prompt: e.target.value })}
                      className="w-full p-2 rounded-[10px] apple-input text-[10.5px] font-mono-code text-slate-700 dark:text-slate-200 leading-relaxed resize-y"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Inline Error Banner */}
        {bannerError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/25 bg-rose-500/8 px-2.5 py-2 text-[11px] text-rose-700 dark:text-rose-300 leading-snug"
          >
            {bannerError}
          </div>
        )}

        {/* Primary Execute / Cancel + Export prompts.md */}
        <div className="space-y-2 pt-0.5">
          {running || planning ? (
            <button
              type="button"
              onClick={handleCancel}
              className="w-full h-9 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <StopCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t.aiSplit.cancelBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleRunGeneration()}
              className="w-full h-9 rounded-full apple-glass-prominent text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.aiSplit.generateBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportPromptsMd}
            className="w-full h-8 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.aiSplit.exportPromptsBtn}</span>
          </button>
        </div>

        <p className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
          <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{t.aiSplit.banana3Credit}</span>
        </p>
      </section>

      {/* Hidden File Inputs */}
      <input
        ref={configInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) await handleImportConfigFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={planInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) await handleImportPlanFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={sourceInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) await handlePickSourceFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
