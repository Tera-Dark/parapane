import {
  Archive,
  Check,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  ImagePlus,
  Layers,
  Pencil,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { Translations } from '../i18n/translations';
import type {
  LayerKey,
  SavedCardRecord,
  VaultAssetCategory,
  VaultAssetRecord,
} from '../types/card';
import {
  filterSavedCards,
  filterVaultAssets,
  formatBytes,
} from '../utils/resourceStore';

interface ResourceManagerDrawerProps {
  open: boolean;
  t: Translations;
  cards: SavedCardRecord[];
  assets: VaultAssetRecord[];
  activeCardId: string | null;
  activeCardTitle: string;
  saving: boolean;
  onClose: () => void;
  onSaveCurrentCard: (saveAsNew?: boolean) => void;
  onNewBlankCard: () => void;
  onOpenCard: (record: SavedCardRecord) => void;
  onDuplicateCard: (record: SavedCardRecord) => void;
  onRenameCard: (id: string, nextName: string) => void;
  onDeleteCard: (id: string) => void;
  onExportSingleCard: (record: SavedCardRecord) => void;
  onExportWorkspaceBackup: () => void;
  onImportWorkspaceFile: (file: File) => void;
  onUploadVaultFiles: (files: FileList, category: Exclude<VaultAssetCategory, 'all'>) => void;
  onCollectCurrentLayers: () => void;
  onApplyAssetToLayer: (asset: VaultAssetRecord, target: LayerKey) => void;
  onApplySvgAsset: (asset: VaultAssetRecord, slot: 'behind' | 'front') => void;
  onDeleteAsset: (id: string) => void;
}

const ASSET_CATEGORIES: VaultAssetCategory[] = ['all', 'l1', 'l2', 'l3', 'l4', 'svg'];

export function ResourceManagerDrawer({
  open,
  t,
  cards,
  assets,
  activeCardId,
  activeCardTitle,
  saving,
  onClose,
  onSaveCurrentCard,
  onNewBlankCard,
  onOpenCard,
  onDuplicateCard,
  onRenameCard,
  onDeleteCard,
  onExportSingleCard,
  onExportWorkspaceBackup,
  onImportWorkspaceFile,
  onUploadVaultFiles,
  onCollectCurrentLayers,
  onApplyAssetToLayer,
  onApplySvgAsset,
  onDeleteAsset,
}: ResourceManagerDrawerProps) {
  const [tab, setTab] = useState<'cards' | 'assets'>('cards');
  const [search, setSearch] = useState('');
  const [assetCategory, setAssetCategory] = useState<VaultAssetCategory>('all');
  const [uploadCategory, setUploadCategory] =
    useState<Exclude<VaultAssetCategory, 'all'>>('l3');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const backupInputRef = useRef<HTMLInputElement>(null);
  const vaultUploadInputRef = useRef<HTMLInputElement>(null);

  const filteredCards = useMemo(() => filterSavedCards(cards, search), [cards, search]);
  const filteredAssets = useMemo(
    () => filterVaultAssets(assets, assetCategory, search),
    [assets, assetCategory, search]
  );

  const totalAssetBytes = useMemo(
    () => assets.reduce((sum, item) => sum + (item.sizeBytes || 0), 0),
    [assets]
  );

  if (!open) return null;

  const commitRename = (id: string) => {
    const trimmed = editingName.trim();
    if (trimmed) onRenameCard(id, trimmed);
    setEditingCardId(null);
    setEditingName('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/36 backdrop-blur-sm"
    >
      <div className="w-full max-w-[540px] h-full flex flex-col apple-glass-panel border-y-0 border-r-0 rounded-l-[24px] text-slate-900 dark:text-slate-100">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-900/8 dark:border-white/10 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id="resource-drawer-title" className="text-base font-semibold tracking-tight">
              {t.library.title}
            </h2>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-0.5">
              {t.library.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-8 h-8 rounded-full apple-glass-pill flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-Tabs + Search */}
        <div className="px-5 py-3 border-b border-slate-900/8 dark:border-white/10 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Resource manager views"
              className="inline-flex p-1 rounded-full apple-segmented"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'cards'}
                onClick={() => {
                  setTab('cards');
                  setConfirmDeleteId(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  tab === 'cards'
                    ? 'apple-segmented-active font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.library.cardsTab}</span>
                <span className="font-mono-code text-[10px] opacity-70">{cards.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'assets'}
                onClick={() => {
                  setTab('assets');
                  setConfirmDeleteId(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  tab === 'assets'
                    ? 'apple-segmented-active font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.library.assetsTab}</span>
                <span className="font-mono-code text-[10px] opacity-70">{assets.length}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                title={t.library.importBackup}
                className="h-8 px-3 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.library.importShort}</span>
              </button>
              <button
                type="button"
                onClick={onExportWorkspaceBackup}
                disabled={cards.length === 0 && assets.length === 0}
                title={t.library.exportBackup}
                className="h-8 px-3 rounded-full apple-glass-pill text-[11px] font-medium text-slate-800 dark:text-slate-100 disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.library.backupShort}</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === 'cards' ? t.library.searchCardsPlaceholder : t.library.searchAssetsPlaceholder
              }
              aria-label={t.library.searchCardsPlaceholder}
              className="w-full h-9 pl-9 pr-3.5 rounded-full text-xs apple-input text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Body Content */}
        {tab === 'cards' ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
            {/* Active Card Action Bar */}
            <div className="p-3.5 rounded-[18px] apple-glass-card space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-mono-code uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.library.currentCanvas}
                  </div>
                  <div className="text-sm font-semibold truncate">
                    {activeCardTitle || t.library.untitledCard}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onNewBlankCard}
                  className="h-8 px-3 rounded-full apple-glass-pill text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.library.newBlankCard}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onSaveCurrentCard(false)}
                  className="flex-1 h-9 px-3 rounded-full apple-glass-prominent text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {activeCardId ? t.library.updateCurrentCard : t.library.saveCurrentCard}
                  </span>
                </button>
                {activeCardId && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onSaveCurrentCard(true)}
                    className="h-9 px-3.5 rounded-full apple-glass-pill text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    {t.library.saveAsCopy}
                  </button>
                )}
              </div>
            </div>

            {/* Saved Cards Grid */}
            {filteredCards.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-900/15 dark:border-white/15 space-y-2">
                <Layers className="w-7 h-7 mx-auto text-slate-400" aria-hidden="true" />
                <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  {t.library.emptyCardsTitle}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[300px] mx-auto">
                  {t.library.emptyCardsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredCards.map((card) => {
                  const isActive = card.id === activeCardId;
                  const isEditing = editingCardId === card.id;
                  const isConfirmingDelete = confirmDeleteId === card.id;
                  const dateLabel = new Date(card.updatedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <article
                      key={card.id}
                      className={`rounded-[18px] apple-glass-card overflow-hidden flex flex-col transition-all ${
                        isActive ? 'ring-2 ring-[var(--apple-accent)] border-[var(--apple-accent)]' : ''
                      }`}
                    >
                      {/* Thumbnail preview */}
                      <button
                        type="button"
                        onClick={() => onOpenCard(card)}
                        className="relative aspect-[3/4] w-full checker-bg overflow-hidden flex items-center justify-center group cursor-pointer"
                      >
                        {card.thumbnailUrl ? (
                          <img
                            src={card.thumbnailUrl}
                            alt={card.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain p-2 transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <Layers className="w-8 h-8 text-slate-400/70" aria-hidden="true" />
                        )}
                        {isActive && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#1F356B] text-white dark:bg-[#E8F1FF] dark:text-[#0B1222] text-[10px] font-semibold">
                            {t.library.editingBadge}
                          </span>
                        )}
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-slate-900/65 text-white font-mono-code text-[9.5px]">
                          {card.project.craft.aspectRatio === 'custom'
                            ? `${card.project.craft.customWidthMm ?? 70}×${card.project.craft.customHeightMm ?? 100}`
                            : card.project.craft.aspectRatio}
                        </span>
                      </button>

                      {/* Card Metadata & Actions */}
                      <div className="p-2.5 space-y-2 border-t border-slate-900/8 dark:border-white/10">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitRename(card.id);
                                if (e.key === 'Escape') setEditingCardId(null);
                              }}
                              aria-label={t.library.renameCard}
                              autoFocus
                              className="flex-1 min-w-0 h-7 px-2 rounded-md text-xs bg-white dark:bg-slate-900 border border-[#1F356B] dark:border-sky-300"
                            />
                            <button
                              type="button"
                              onClick={() => commitRename(card.id)}
                              aria-label={t.library.confirmRename}
                              className="w-7 h-7 rounded-md bg-[#1F356B] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => onOpenCard(card)}
                              className="text-left text-xs font-semibold truncate hover:text-[#1F356B] dark:hover:text-sky-300 cursor-pointer"
                            >
                              {card.name}
                            </button>
                            <span className="font-mono-code text-[10px] text-slate-400 shrink-0">
                              {dateLabel}
                            </span>
                          </div>
                        )}

                        {isConfirmingDelete ? (
                          <div className="flex items-center justify-between gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCard(card.id);
                                setConfirmDeleteId(null);
                              }}
                              className="flex-1 h-7 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-medium cursor-pointer"
                            >
                              {t.library.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-7 px-2.5 rounded-md border border-slate-900/12 dark:border-white/14 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              {t.library.cancel}
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => onOpenCard(card)}
                              className="h-7 px-3 rounded-full apple-glass-pill text-[11px] font-medium cursor-pointer"
                            >
                              {t.library.openCard}
                            </button>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCardId(card.id);
                                  setEditingName(card.name);
                                }}
                                aria-label={`${t.library.renameCard} ${card.name}`}
                                title={t.library.renameCard}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/[0.06] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDuplicateCard(card)}
                                aria-label={`${t.library.duplicateCard} ${card.name}`}
                                title={t.library.duplicateCard}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/[0.06] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onExportSingleCard(card)}
                                aria-label={`${t.library.exportCardJson} ${card.name}`}
                                title={t.library.exportCardJson}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/[0.06] cursor-pointer"
                              >
                                <Download className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(card.id)}
                                aria-label={`${t.library.deleteCard} ${card.name}`}
                                title={t.library.deleteCard}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
            {/* Asset Upload & Collect Strip */}
            <div className="p-3.5 rounded-[18px] apple-glass-card space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t.library.uploadTargetCategory}
                </span>
                <span className="font-mono-code text-[10.5px] text-slate-500 dark:text-slate-400">
                  {assets.length} · {formatBytes(totalAssetBytes)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={uploadCategory}
                  onChange={(e) =>
                    setUploadCategory(e.target.value as Exclude<VaultAssetCategory, 'all'>)
                  }
                  aria-label={t.library.uploadTargetCategory}
                  className="h-8 px-2.5 rounded-full text-[11.5px] apple-input"
                >
                  <option value="l1">{t.library.catLabels.l1}</option>
                  <option value="l2">{t.library.catLabels.l2}</option>
                  <option value="l3">{t.library.catLabels.l3}</option>
                  <option value="l4">{t.library.catLabels.l4}</option>
                  <option value="svg">{t.library.catLabels.svg}</option>
                </select>
                <button
                  type="button"
                  onClick={() => vaultUploadInputRef.current?.click()}
                  className="flex-1 h-8 px-3 rounded-full apple-glass-prominent text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.library.uploadAssetsBtn}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onCollectCurrentLayers}
                className="w-full h-8 px-3 rounded-full apple-glass-pill text-[11.5px] font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--apple-accent-text)]" aria-hidden="true" />
                <span>{t.library.collectCurrentLayersBtn}</span>
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {ASSET_CATEGORIES.map((cat) => {
                const active = assetCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAssetCategory(cat)}
                    aria-pressed={active}
                    className={`h-7 px-3 rounded-full text-[11px] font-medium cursor-pointer ${
                      active
                        ? 'apple-glass-prominent'
                        : 'apple-glass-pill text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {t.library.catLabels[cat]}
                  </button>
                );
              })}
            </div>

            {/* Asset Cards Grid */}
            {filteredAssets.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-900/15 dark:border-white/15 space-y-2">
                <ImagePlus className="w-7 h-7 mx-auto text-slate-400" aria-hidden="true" />
                <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  {t.library.emptyAssetsTitle}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[320px] mx-auto">
                  {t.library.emptyAssetsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredAssets.map((asset) => {
                  const isSvg = asset.category === 'svg' || asset.mimeType.includes('svg');
                  return (
                    <article
                      key={asset.id}
                      className="rounded-[18px] apple-glass-card overflow-hidden flex flex-col"
                    >
                      <div className="relative h-28 checker-bg flex items-center justify-center p-2 overflow-hidden">
                        {asset.dataUrl ? (
                          <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            referrerPolicy="no-referrer"
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <span className="font-mono-code text-xs text-slate-400">SVG</span>
                        )}
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/70 text-white font-mono-code text-[9.5px] uppercase">
                          {asset.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteAsset(asset.id)}
                          aria-label={`${t.library.deleteAsset} ${asset.name}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-white/85 dark:bg-slate-900/80 text-slate-600 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="p-2 space-y-1.5 border-t border-slate-900/8 dark:border-white/10">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-medium truncate" title={asset.name}>
                            {asset.name}
                          </span>
                          <span className="font-mono-code text-[9.5px] text-slate-400 shrink-0">
                            {formatBytes(asset.sizeBytes)}
                          </span>
                        </div>

                        {isSvg ? (
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() => onApplySvgAsset(asset, 'behind')}
                              className="h-6 rounded-md border border-slate-900/12 dark:border-white/14 hover:bg-[#1F356B] hover:text-white dark:hover:bg-[#E8F1FF] dark:hover:text-[#0B1222] text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              → {t.library.applyBehindSvg}
                            </button>
                            <button
                              type="button"
                              onClick={() => onApplySvgAsset(asset, 'front')}
                              className="h-6 rounded-md border border-slate-900/12 dark:border-white/14 hover:bg-[#1F356B] hover:text-white dark:hover:bg-[#E8F1FF] dark:hover:text-[#0B1222] text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              → {t.library.applyFrontSvg}
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-4 gap-1">
                            {(['l1', 'l2', 'l3', 'l4'] as const).map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => onApplyAssetToLayer(asset, slot)}
                                aria-label={`Apply ${asset.name} to ${slot.toUpperCase()}`}
                                className="h-6 rounded-md border border-slate-900/12 dark:border-white/14 hover:bg-[#1F356B] hover:text-white dark:hover:bg-[#E8F1FF] dark:hover:text-[#0B1222] font-mono-code text-[10px] font-semibold uppercase transition-colors cursor-pointer"
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Drawer Footer Hint */}
        <div className="px-5 py-2.5 border-t border-slate-900/8 dark:border-white/10 text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between shrink-0">
          <span>{t.library.storageNotice}</span>
          <span className="font-mono-code">Ctrl/Cmd + S</span>
        </div>

        <input
          ref={backupInputRef}
          type="file"
          accept=".json,.parapane.json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportWorkspaceFile(file);
            e.target.value = '';
          }}
        />
        <input
          ref={vaultUploadInputRef}
          type="file"
          accept="image/*,.svg,image/svg+xml"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              onUploadVaultFiles(e.target.files, uploadCategory);
            }
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
