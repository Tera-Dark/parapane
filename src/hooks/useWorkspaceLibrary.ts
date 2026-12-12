import { useCallback, useEffect, useState } from 'react';
import type { Translations } from '../i18n/translations';
import type {
  CardProjectState,
  LayerKey,
  Locale,
  SavedCardRecord,
  VaultAssetCategory,
  VaultAssetRecord,
} from '../types/card';
import { processImageWithMatting } from '../utils/alphaMatting';
import { renderCardThumbnail } from '../utils/canvasExporter';
import {
  createBlankCardProject,
  deserializeProject,
  serializeProject,
} from '../utils/projectSerializer';
import {
  deleteCardRecord,
  deleteVaultAsset,
  estimateDataUrlBytes,
  generateResourceId,
  listSavedCards,
  listVaultAssets,
  parseWorkspaceBackup,
  saveCardRecord,
  saveVaultAsset,
  serializeWorkspaceBackup,
} from '../utils/resourceStore';
import {
  buildProjectStateFromSamplePack,
  getSamplePackPreset,
  PUBLIC_PHOTO_25D_PACKS,
  resolveProcessedSampleUrl,
  SAMPLE_PACKS,
} from '../utils/samplePacks';
import { ALL_LAYER_KEYS } from './useCardProject';

interface UseWorkspaceLibraryOptions {
  locale: Locale;
  t: Translations;
  project: CardProjectState;
  commitChange: (updater: (prev: CardProjectState) => CardProjectState) => void;
  showToast: (msg: string) => void;
  onCloseLibrary: () => void;
}

export function useWorkspaceLibrary({
  locale,
  t,
  project,
  commitChange,
  showToast,
  onCloseLibrary,
}: UseWorkspaceLibraryOptions) {
  const [savingCard, setSavingCard] = useState(false);
  const [savedCards, setSavedCards] = useState<SavedCardRecord[]>([]);
  const [vaultAssets, setVaultAssets] = useState<VaultAssetRecord[]>([]);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    interface LocalLibraryEntry {
      id: string;
      seedVersion?: number;
      nameZh?: string;
      nameEn?: string;
      project: unknown;
    }

    Promise.all([listSavedCards(), listVaultAssets()])
      .then(async ([cards, assets]) => {
        if (cancelled) return;
        let nextCards = cards;
        let didMutateCards = false;

        // Publicly auto-seed the 4 curated Real-Photo 2.5D cards on all origins (GitHub Pages + localhost)
        for (const pack of PUBLIC_PHOTO_25D_PACKS) {
          const recordId = `card-${pack.id}`;
          const seedFlagKey = `parapane:public-photo-seed:${pack.id}:v1`;

          let alreadySeeded = false;
          try {
            alreadySeeded = window.localStorage.getItem(seedFlagKey) === '1';
          } catch {
            alreadySeeded = false;
          }

          const existing = nextCards.find((c) => c.id === recordId);
          const hasLegacyLocalUrl = Boolean(
            existing &&
              (existing.project.layers.l1?.sourceUrl?.startsWith('/local-library/') ||
                existing.project.layers.l3?.sourceUrl?.startsWith('/local-library/'))
          );

          if (!alreadySeeded && (!existing || hasLegacyLocalUrl)) {
            const seedProject = buildProjectStateFromSamplePack(pack.id, locale);
            const nowIso = new Date().toISOString();
            const thumb = await renderCardThumbnail(seedProject);
            const cardName = locale === 'zh' ? pack.nameZh : pack.nameEn;

            const seededRecord: SavedCardRecord = {
              id: recordId,
              name: cardName,
              createdAt: existing?.createdAt ?? nowIso,
              updatedAt: nowIso,
              thumbnailUrl: thumb,
              project: serializeProject(seedProject),
            };
            await saveCardRecord(seededRecord);
            didMutateCards = true;
            try {
              window.localStorage.setItem(seedFlagKey, '1');
            } catch {
              // ignore storage quota errors
            }
          }
        }

        const isLocalOrigin =
          import.meta.env.DEV ||
          window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1';

        if (isLocalOrigin) {
          try {
            const resp = await fetch('/local-library/manifest.json', { cache: 'no-store' });
            if (resp.ok) {
              const manifest = (await resp.json()) as { cards?: LocalLibraryEntry[] };
              const entries = Array.isArray(manifest?.cards) ? manifest.cards : [];
              for (const entry of entries) {
                if (!entry || typeof entry.id !== 'string' || !entry.project) continue;
                const version = typeof entry.seedVersion === 'number' ? entry.seedVersion : 1;
                const seedFlagKey = `parapane:local-seed:${entry.id}:v${version}`;

                let alreadySeeded = false;
                try {
                  alreadySeeded = window.localStorage.getItem(seedFlagKey) === '1';
                } catch {
                  alreadySeeded = false;
                }

                const existing = nextCards.find((c) => c.id === entry.id);

                if (!alreadySeeded && (!existing || version > 1)) {
                  const parsed = deserializeProject(JSON.stringify(entry.project));
                  if (!parsed.ok) continue;
                  const seedProject = parsed.project;
                  const nowIso = new Date().toISOString();
                  const thumb = await renderCardThumbnail(seedProject);
                  const cardName =
                    (locale === 'zh' ? entry.nameZh : entry.nameEn) ||
                    seedProject.copy.title ||
                    entry.id;

                  const seededRecord: SavedCardRecord = {
                    id: entry.id,
                    name: cardName,
                    createdAt: existing?.createdAt ?? nowIso,
                    updatedAt: nowIso,
                    thumbnailUrl: thumb,
                    project: serializeProject(seedProject),
                  };
                  await saveCardRecord(seededRecord);
                  didMutateCards = true;
                  try {
                    window.localStorage.setItem(seedFlagKey, '1');
                  } catch {
                    // ignore storage quota errors
                  }
                }
              }
            }
          } catch {
            // Local library manifest is optional and git-ignored; silently skip when absent
          }
        }

        if (didMutateCards) {
          nextCards = await listSavedCards();
        }

        if (cancelled) return;
        setSavedCards(nextCards);
        setVaultAssets(assets);
      })
      .catch(() => {
        // Fallback silently if storage is blocked in restricted contexts
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const handleSaveCurrentCard = useCallback(
    async (saveAsNew = false) => {
      setSavingCard(true);
      try {
        const now = new Date();
        const existing =
          !saveAsNew && activeCardId
            ? savedCards.find((c) => c.id === activeCardId) ?? null
            : null;
        const id = existing ? existing.id : generateResourceId('card');
        const baseName = project.copy.title?.trim() || t.library.untitledCard;
        const name = existing
          ? existing.name === baseName
            ? existing.name
            : baseName
          : saveAsNew
          ? `${baseName} (${locale === 'zh' ? '副本' : 'Copy'})`
          : baseName;

        const thumbnailUrl = await renderCardThumbnail(project);
        const record: SavedCardRecord = {
          id,
          name,
          createdAt: existing?.createdAt ?? now.toISOString(),
          updatedAt: now.toISOString(),
          thumbnailUrl,
          project: serializeProject(project, now),
        };
        await saveCardRecord(record);
        const updated = await listSavedCards();
        setSavedCards(updated);
        setActiveCardId(id);
        showToast(t.toasts.cardSaved(name));
      } catch (err) {
        const detail = err instanceof Error ? err.message : 'Storage error';
        showToast(t.toasts.projectInvalid(detail));
      } finally {
        setSavingCard(false);
      }
    },
    [activeCardId, locale, project, savedCards, showToast, t]
  );

  const handleNewBlankCard = useCallback(() => {
    const blank = createBlankCardProject(locale);
    commitChange(() => blank);
    setActiveCardId(null);
    onCloseLibrary();
    showToast(t.toasts.newCardCreated);
  }, [commitChange, locale, onCloseLibrary, showToast, t]);

  const handleOpenSavedCard = useCallback(
    async (record: SavedCardRecord) => {
      const parsed = deserializeProject(JSON.stringify(record.project));
      if (!parsed.ok) {
        showToast(t.toasts.projectInvalid(parsed.error));
        return;
      }
      const restored = parsed.project;
      if (restored.samplePackId && SAMPLE_PACKS.some((p) => p.id === restored.samplePackId)) {
        const presets = getSamplePackPreset(restored.samplePackId);
        for (const k of ALL_LAYER_KEYS) {
          const l = restored.layers[k];
          if (!l.sourceUrl || (!l.sourceUrl.startsWith('data:') && l.sourceUrl !== presets[k].url)) {
            l.sourceUrl = presets[k].url;
            l.processedUrl = await resolveProcessedSampleUrl(presets[k]);
          }
        }
      } else {
        for (const k of ALL_LAYER_KEYS) {
          const l = restored.layers[k];
          if (l.sourceUrl && l.alphaMode !== 'none') {
            try {
              l.processedUrl = await processImageWithMatting(l.sourceUrl, {
                mode: l.alphaMode,
                tolerance: l.tolerance,
                feather: l.feather,
                edgeChoke: l.edgeChoke ?? 0,
              });
            } catch {
              l.processedUrl = l.sourceUrl;
            }
          }
        }
      }

      commitChange(() => restored);
      setActiveCardId(record.id);
      onCloseLibrary();
      showToast(t.toasts.cardOpened(record.name));
    },
    [commitChange, onCloseLibrary, showToast, t]
  );

  const handleDuplicateSavedCard = useCallback(
    async (record: SavedCardRecord) => {
      try {
        const now = new Date().toISOString();
        const copyName = `${record.name} (${locale === 'zh' ? '副本' : 'Copy'})`;
        const cloned: SavedCardRecord = {
          ...record,
          id: generateResourceId('card'),
          name: copyName,
          createdAt: now,
          updatedAt: now,
        };
        await saveCardRecord(cloned);
        setSavedCards(await listSavedCards());
        showToast(t.toasts.cardDuplicated(copyName));
      } catch (err) {
        showToast(t.toasts.projectInvalid(err instanceof Error ? err.message : 'Duplicate failed'));
      }
    },
    [locale, showToast, t]
  );

  const handleRenameSavedCard = useCallback(
    async (id: string, nextName: string) => {
      const target = savedCards.find((c) => c.id === id);
      if (!target) return;
      try {
        const updatedRecord: SavedCardRecord = {
          ...target,
          name: nextName,
          updatedAt: new Date().toISOString(),
        };
        await saveCardRecord(updatedRecord);
        setSavedCards(await listSavedCards());
      } catch (err) {
        showToast(t.toasts.projectInvalid(err instanceof Error ? err.message : 'Rename failed'));
      }
    },
    [savedCards, showToast, t]
  );

  const handleDeleteSavedCard = useCallback(
    async (id: string) => {
      await deleteCardRecord(id);
      setSavedCards(await listSavedCards());
      if (activeCardId === id) setActiveCardId(null);
      showToast(t.toasts.cardDeleted);
    },
    [activeCardId, showToast, t]
  );

  const handleExportSingleSavedCard = useCallback(
    (record: SavedCardRecord) => {
      const blob = new Blob([JSON.stringify(record.project, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `${(record.name || 'parapane').replace(/\s+/g, '-')}.parapane.json`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      showToast(t.toasts.projectSaved);
    },
    [showToast, t]
  );

  const handleExportWorkspaceBackup = useCallback(() => {
    const bundle = serializeWorkspaceBackup(savedCards, vaultAssets);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `ParaPane-Workspace-${new Date().toISOString().slice(0, 10)}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    showToast(t.toasts.workspaceExported);
  }, [savedCards, showToast, t, vaultAssets]);

  const handleImportWorkspaceFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = parseWorkspaceBackup(text);
        if (!parsed.ok) {
          showToast(t.toasts.projectInvalid(parsed.error));
          return;
        }
        for (const card of parsed.cards) {
          await saveCardRecord(card);
        }
        for (const asset of parsed.assets) {
          await saveVaultAsset(asset);
        }
        setSavedCards(await listSavedCards());
        setVaultAssets(await listVaultAssets());
        showToast(t.toasts.workspaceImported(parsed.cards.length, parsed.assets.length));
      } catch (err) {
        showToast(t.toasts.projectInvalid(err instanceof Error ? err.message : 'Import failed'));
      }
    },
    [showToast, t]
  );

  const handleUploadVaultFiles = useCallback(
    async (files: FileList, category: Exclude<VaultAssetCategory, 'all'>) => {
      const list = Array.from(files);
      let count = 0;
      for (const file of list) {
        const isSvg = file.type.includes('svg') || file.name.toLowerCase().endsWith('.svg');
        if (!isSvg && !file.type.startsWith('image/')) continue;

        let dataUrl = '';
        let svgText: string | undefined;
        if (isSvg) {
          svgText = await file.text();
          dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
        } else {
          dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }

        const asset: VaultAssetRecord = {
          id: generateResourceId('asset'),
          name: file.name,
          category: isSvg ? 'svg' : category,
          mimeType: isSvg ? 'image/svg+xml' : file.type || 'image/png',
          dataUrl,
          ...(svgText ? { svgText } : {}),
          sizeBytes: file.size || estimateDataUrlBytes(dataUrl),
          createdAt: new Date().toISOString(),
        };
        await saveVaultAsset(asset);
        count++;
      }

      if (count > 0) {
        setVaultAssets(await listVaultAssets());
        showToast(t.toasts.assetsUploaded(count));
      }
    },
    [showToast, t]
  );

  const handleSaveLayerToVault = useCallback(
    async (key: LayerKey) => {
      const layer = project.layers[key];
      const url = layer.processedUrl ?? layer.sourceUrl;
      if (!url) return;
      const asset: VaultAssetRecord = {
        id: generateResourceId('asset'),
        name: layer.fileName || layer.customName || `${project.copy.title || 'card'}-${key}.png`,
        category: key,
        mimeType: 'image/png',
        dataUrl: url,
        sizeBytes: estimateDataUrlBytes(url),
        createdAt: new Date().toISOString(),
      };
      await saveVaultAsset(asset);
      setVaultAssets(await listVaultAssets());
      showToast(t.toasts.assetsUploaded(1));
    },
    [project, showToast, t]
  );

  const handleCollectCurrentLayers = useCallback(async () => {
    const existingUrls = new Set(vaultAssets.map((a) => a.dataUrl));
    let collected = 0;
    for (const key of ALL_LAYER_KEYS) {
      const layer = project.layers[key];
      const url = layer.processedUrl ?? layer.sourceUrl;
      if (!url || existingUrls.has(url)) continue;
      existingUrls.add(url);
      await saveVaultAsset({
        id: generateResourceId('asset'),
        name: layer.fileName || layer.customName || `${project.copy.title || 'card'}-${key}.png`,
        category: key,
        mimeType: 'image/png',
        dataUrl: url,
        sizeBytes: estimateDataUrlBytes(url),
        createdAt: new Date().toISOString(),
      });
      collected++;
    }
    const collectSvg = async (svgMarkup: string | null | undefined, suffix: string) => {
      if (!svgMarkup) return;
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
      if (existingUrls.has(dataUrl)) return;
      existingUrls.add(dataUrl);
      await saveVaultAsset({
        id: generateResourceId('asset'),
        name: `${project.copy.title || 'card'}-${suffix}.svg`,
        category: 'svg',
        mimeType: 'image/svg+xml',
        dataUrl,
        svgText: svgMarkup,
        sizeBytes: svgMarkup.length,
        createdAt: new Date().toISOString(),
      });
      collected++;
    };
    await collectSvg(project.customBehindSvg, 'behind');
    await collectSvg(project.customFrontSvg, 'front');
    setVaultAssets(await listVaultAssets());
    showToast(t.toasts.layersCollected(collected));
  }, [project, showToast, t, vaultAssets]);

  const handleApplyAssetToLayer = useCallback(
    async (asset: VaultAssetRecord, target: LayerKey) => {
      let processedUrl = asset.dataUrl;
      const defaultMode = asset.dataUrl.startsWith('data:image/png')
        ? 'none'
        : target === 'l3'
        ? 'flood-fill'
        : 'luminance';
      if (defaultMode !== 'none') {
        try {
          processedUrl = await processImageWithMatting(asset.dataUrl, {
            mode: defaultMode,
            tolerance: target === 'l3' ? 28 : 22,
            feather: true,
          });
        } catch {
          processedUrl = asset.dataUrl;
        }
      }
      commitChange((prev) => ({
        ...prev,
        samplePackId: null,
        layers: {
          ...prev.layers,
          [target]: {
            ...prev.layers[target],
            visible: true,
            alphaMode: defaultMode,
            sourceUrl: asset.dataUrl,
            processedUrl,
            fileName: asset.name,
          },
        },
      }));
      showToast(t.toasts.assetApplied(target.toUpperCase()));
    },
    [commitChange, showToast, t]
  );

  const handleApplySvgAsset = useCallback(
    (asset: VaultAssetRecord, slot: 'behind' | 'front') => {
      const svgMarkup = asset.svgText ?? '';
      if (!svgMarkup) return;
      commitChange((prev) => ({
        ...prev,
        customBehindSvg: slot === 'behind' ? svgMarkup : prev.customBehindSvg ?? null,
        customFrontSvg: slot === 'front' ? svgMarkup : prev.customFrontSvg ?? null,
      }));
      showToast(
        t.toasts.assetApplied(slot === 'behind' ? t.library.applyBehindSvg : t.library.applyFrontSvg)
      );
    },
    [commitChange, showToast, t]
  );

  const handleDeleteVaultAsset = useCallback(async (id: string) => {
    await deleteVaultAsset(id);
    setVaultAssets(await listVaultAssets());
  }, []);

  return {
    savingCard,
    savedCards,
    vaultAssets,
    activeCardId,
    setActiveCardId,
    handleSaveCurrentCard,
    handleNewBlankCard,
    handleOpenSavedCard,
    handleDuplicateSavedCard,
    handleRenameSavedCard,
    handleDeleteSavedCard,
    handleExportSingleSavedCard,
    handleExportWorkspaceBackup,
    handleImportWorkspaceFile,
    handleUploadVaultFiles,
    handleSaveLayerToVault,
    handleCollectCurrentLayers,
    handleApplyAssetToLayer,
    handleApplySvgAsset,
    handleDeleteVaultAsset,
  };
}
