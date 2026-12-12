import { ImagePlus, Maximize2, Minimize2, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Translations } from '../i18n/translations';
import type { CardProjectState, ExplodedLayerId, Locale, SceneId } from '../types/card';
import { resolveAspectSpec, SCENE_META } from '../types/card';
import {
  computeCastShadowOffset,
  computeHeroFloatShadow,
  computeIdleTilt,
  computeLayerParallaxXY,
  computeLayerZDepths,
  computeLivingMotionOffset,
  computePointerTilt,
  dampAngle,
} from '../utils/parallaxMath';
import {
  buildTemplateBehindSVG,
  buildTemplateFrontSVG,
  sanitizeCustomSvg,
} from '../utils/templates';
import { LAYER_LAYOUT_SPEC } from '../utils/layerLayout';
import { ParticleFxOverlay } from './ParticleFxOverlay';

interface AcrylicCardStageProps {
  t: Translations;
  locale: Locale;
  state: CardProjectState;
  exploded: boolean;
  showSafeZone?: boolean;
  focusedLayer: ExplodedLayerId | null;
  gyroEnabled: boolean;
  mobileSheetOpen: boolean;
  resetSignal: number;
  onSelectScene: (scene: SceneId) => void;
  onSelectFocusedLayer: (layer: ExplodedLayerId | null) => void;
  onResetView: () => void;
  onDropFiles: (files: FileList) => void;
  onTriggerBatchUpload: () => void;
  onLoadDefaultSample: () => void;
  onBackdropClick: () => void;
}

const SCENE_LIST: SceneId[] = ['blinds', 'abyss', 'lighttable', 'concrete', 'botanical'];
const EXPLODED_LAYERS: ExplodedLayerId[] = ['l1', 'l2', 'l3', 'l4', 'l5'];
const EDGE_SLICE_FACTORS = [0.14, 0.3, 0.46, 0.62, 0.78, 0.92];

export function AcrylicCardStage({
  t,
  locale,
  state,
  exploded,
  showSafeZone = false,
  focusedLayer,
  gyroEnabled,
  mobileSheetOpen,
  resetSignal,
  onSelectScene,
  onSelectFocusedLayer,
  onResetView,
  onDropFiles,
  onTriggerBatchUpload,
  onLoadDefaultSample,
  onBackdropClick,
}: AcrylicCardStageProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const opticalRef = useRef<HTMLDivElement>(null);
  const frontGlassRef = useRef<HTMLDivElement>(null);
  const edgeSliceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const backRimRef = useRef<HTMLDivElement>(null);
  const slabRef = useRef<HTMLDivElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const l3Ref = useRef<HTMLDivElement>(null);
  const l4Ref = useRef<HTMLDivElement>(null);
  const l5Ref = useRef<HTMLDivElement>(null);

  const physicsRef = useRef({
    targetRotX: 0,
    targetRotY: 0,
    currentRotX: 0,
    currentRotY: 0,
    pointerX: 50,
    pointerY: 50,
    isInteracting: false,
    dragging: false,
    curZ: { l1: -12, l2: -4, l3: 4, l4: 10, l5: 14, slab: -13.5, rim: -15 },
  });

  const explodedRef = useRef(exploded);
  const focusedRef = useRef(focusedLayer);
  const gyroRef = useRef(gyroEnabled);
  const depthMultiplierRef = useRef(state.craft.depth);
  const livingMotionRef = useRef(state.craft.livingMotion);
  const targetZRef = useRef({ l1: -12, l2: -4, l3: 4, l4: 10, l5: 14 });
  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);
  useEffect(() => {
    focusedRef.current = focusedLayer;
  }, [focusedLayer]);
  useEffect(() => {
    gyroRef.current = gyroEnabled;
  }, [gyroEnabled]);
  useEffect(() => {
    depthMultiplierRef.current = state.craft.depth;
  }, [state.craft.depth]);
  useEffect(() => {
    livingMotionRef.current = state.craft.livingMotion;
  }, [state.craft.livingMotion]);

  useEffect(() => {
    physicsRef.current.targetRotX = explodedRef.current ? (focusedRef.current ? 7 : 14) : 0;
    physicsRef.current.targetRotY = explodedRef.current ? (focusedRef.current ? -14 : -30) : 0;
    physicsRef.current.pointerX = 50;
    physicsRef.current.pointerY = 50;
    physicsRef.current.isInteracting = false;
  }, [resetSignal]);

  // Sync CSS custom properties for radius and bevel thickness
  useEffect(() => {
    document.documentElement.style.setProperty('--card-radius', `${state.craft.radius}px`);
    document.documentElement.style.setProperty('--border-thick', `${state.craft.borderThick}px`);
  }, [state.craft.radius, state.craft.borderThick]);

  // Sync fullscreen state when exited via Esc or browser chrome
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void stageRef.current?.requestFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial in restricted contexts
    }
  };

  // 60FPS Spring-Damped 5-Plane 4D Physics Loop (zero React re-renders per frame)
  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      const cardEl = cardWrapperRef.current;
      if (!cardEl) return;
      const p = physicsRef.current;
      if (!p.dragging && e.pointerType !== 'mouse') return;

      const rect = cardEl.getBoundingClientRect();
      const withinStage =
        e.clientX >= rect.left - 260 &&
        e.clientX <= rect.right + 260 &&
        e.clientY >= rect.top - 220 &&
        e.clientY <= rect.bottom + 220;

      if (p.dragging || withinStage) {
        p.isInteracting = true;
        const next = computePointerTilt(
          e.clientX,
          e.clientY,
          rect,
          explodedRef.current,
          Boolean(focusedRef.current)
        );
        p.targetRotX = next.rotX;
        p.targetRotY = next.rotY;
        p.pointerX = next.pointerX;
        p.pointerY = next.pointerY;
      } else if (!p.dragging) {
        p.isInteracting = false;
      }
    };

    const handlePointerUp = () => {
      physicsRef.current.dragging = false;
      physicsRef.current.isInteracting = false;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (!gyroRef.current || physicsRef.current.isInteracting) return;
      const gamma = Math.max(-35, Math.min(35, e.gamma || 0));
      const beta = Math.max(-35, Math.min(35, (e.beta || 45) - 45));
      physicsRef.current.targetRotY = (gamma / 35) * 20;
      physicsRef.current.targetRotX = -(beta / 35) * 20;
      physicsRef.current.pointerX = ((gamma / 35 + 1) / 2) * 100;
      physicsRef.current.pointerY = ((beta / 35 + 1) / 2) * 100;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('deviceorientation', handleOrientation);

    const tick = (now: number) => {
      const tSec = (now - startTime) * 0.001;
      const p = physicsRef.current;

      if (!p.isInteracting && !gyroRef.current) {
        const idle = computeIdleTilt(tSec, explodedRef.current, Boolean(focusedRef.current));
        p.targetRotX = idle.rotX;
        p.targetRotY = idle.rotY;
        p.pointerX = idle.pointerX;
        p.pointerY = idle.pointerY;
      }

      p.currentRotX = dampAngle(p.currentRotX, p.targetRotX, 0.11);
      p.currentRotY = dampAngle(p.currentRotY, p.targetRotY, 0.11);

      const floatY = explodedRef.current ? 0 : Math.sin(tSec * 1.4) * 3.8;

      if (cardWrapperRef.current) {
        cardWrapperRef.current.style.transform = `translateY(${floatY.toFixed(2)}px) rotateX(${p.currentRotX.toFixed(2)}deg) rotateY(${p.currentRotY.toFixed(2)}deg)`;
        const heroShadow = computeHeroFloatShadow(p.currentRotX, p.currentRotY);
        cardWrapperRef.current.style.setProperty('--hero-sx', `${heroShadow.x}px`);
        cardWrapperRef.current.style.setProperty('--hero-sy', `${heroShadow.y}px`);
      }

      // Spring-damp physical Z planes + apply Atropos-style active XY counter-parallax at 60fps
      const tz = targetZRef.current;
      const cz = p.curZ;
      cz.l1 = dampAngle(cz.l1, tz.l1, 0.14);
      cz.l2 = dampAngle(cz.l2, tz.l2, 0.14);
      cz.l3 = dampAngle(cz.l3, tz.l3, 0.14);
      cz.l4 = dampAngle(cz.l4, tz.l4, 0.14);
      cz.l5 = dampAngle(cz.l5, tz.l5, 0.14);
      cz.slab = dampAngle(cz.slab, tz.l1 - (explodedRef.current ? 10 : 1.5), 0.14);
      cz.rim = dampAngle(cz.rim, tz.l1 - (explodedRef.current ? 16 : 3), 0.14);

      const xy = computeLayerParallaxXY(
        p.currentRotX,
        p.currentRotY,
        depthMultiplierRef.current,
        explodedRef.current
      );

      const living = computeLivingMotionOffset(
        tSec,
        livingMotionRef.current,
        explodedRef.current
      );

      if (backRimRef.current) {
        backRimRef.current.style.transform = `translate3d(0px, 0px, ${cz.rim.toFixed(1)}px)`;
      }
      if (slabRef.current) {
        slabRef.current.style.transform = `translate3d(0px, 0px, ${cz.slab.toFixed(1)}px)`;
      }
      for (let i = 0; i < EDGE_SLICE_FACTORS.length; i++) {
        const slice = edgeSliceRefs.current[i];
        if (slice) {
          const z = cz.rim + (cz.l5 - cz.rim) * EDGE_SLICE_FACTORS[i];
          slice.style.transform = `translate3d(0px, 0px, ${z.toFixed(1)}px)`;
        }
      }
      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${xy.l1.x}px, ${xy.l1.y}px, ${cz.l1.toFixed(1)}px)`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `translate3d(${(xy.l2.x + living.l2.bobX).toFixed(2)}px, ${(xy.l2.y + living.l2.bobY).toFixed(2)}px, ${cz.l2.toFixed(1)}px) rotate(${living.l2.rotDeg}deg)`;
      }
      if (l3Ref.current) {
        l3Ref.current.style.transform = `translate3d(${(xy.l3.x + living.l3.bobX).toFixed(2)}px, ${(xy.l3.y + living.l3.bobY).toFixed(2)}px, ${cz.l3.toFixed(1)}px) rotate(${living.l3.rotDeg}deg)`;
      }
      if (l4Ref.current) {
        l4Ref.current.style.transform = `translate3d(${(xy.l4.x + living.l4.bobX).toFixed(2)}px, ${(xy.l4.y + living.l4.bobY).toFixed(2)}px, ${cz.l4.toFixed(1)}px) rotate(${living.l4.rotDeg}deg)`;
      }
      if (l5Ref.current) {
        l5Ref.current.style.transform = `translate3d(${xy.l5.x}px, ${xy.l5.y}px, ${cz.l5.toFixed(1)}px)`;
      }

      if (shadowRef.current) {
        const shadow = computeCastShadowOffset(p.currentRotX, p.currentRotY);
        shadowRef.current.style.transform = `translate3d(${shadow.x}px, ${shadow.y}px, -74px)`;
      }

      if (opticalRef.current) {
        opticalRef.current.style.setProperty('--pointer-x', `${p.pointerX.toFixed(1)}%`);
        opticalRef.current.style.setProperty('--pointer-y', `${p.pointerY.toFixed(1)}%`);
      }
      if (frontGlassRef.current) {
        frontGlassRef.current.style.setProperty('--pointer-x', `${p.pointerX.toFixed(1)}%`);
        frontGlassRef.current.style.setProperty('--pointer-y', `${p.pointerY.toFixed(1)}%`);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const spec = useMemo(
    () => resolveAspectSpec(state.craft),
    [state.craft.aspectRatio, state.craft.customWidthMm, state.craft.customHeightMm]
  );
  const zDepths = useMemo(
    () =>
      computeLayerZDepths(state.craft.depth, exploded, {
        l1: state.layers.l1.zOffset,
        l2: state.layers.l2.zOffset,
        l3: state.layers.l3.zOffset,
        l4: state.layers.l4.zOffset,
      }),
    [
      state.craft.depth,
      exploded,
      state.layers.l1.zOffset,
      state.layers.l2.zOffset,
      state.layers.l3.zOffset,
      state.layers.l4.zOffset,
    ]
  );

  useEffect(() => {
    targetZRef.current = zDepths;
  }, [zDepths]);

  const behindSvg = useMemo(() => {
    const custom = sanitizeCustomSvg(state.customBehindSvg);
    return custom ?? buildTemplateBehindSVG(state.template, state.copy, spec);
  }, [state.customBehindSvg, state.template, state.copy, spec]);

  const frontSvg = useMemo(() => {
    const custom = sanitizeCustomSvg(state.customFrontSvg);
    return custom ?? buildTemplateFrontSVG(state.template, state.copy, spec);
  }, [state.customFrontSvg, state.template, state.copy, spec]);

  const cardWidthStyle = useMemo(() => {
    const ratio = spec.widthRatio / spec.heightRatio;
    if (isFullscreen) {
      if (ratio >= 2.1) return 'min(90vw, 860px, calc(76dvh * 2.3333))';
      if (ratio >= 1.5) return 'min(88vw, 780px, calc(80dvh * 1.7778))';
      if (ratio >= 1.15) return 'min(84vw, 560px)';
      if (ratio >= 0.92) return 'min(80vw, 480px)';
      if (ratio >= 0.72) return 'min(78vw, 440px)';
      return `min(78vw, calc(84dvh * ${ratio.toFixed(4)}), 420px)`;
    }
    if (ratio >= 2.1) return 'min(86vw, 620px, calc(60dvh * 2.3333))';
    if (ratio >= 1.5) return 'min(82vw, 560px, calc(66dvh * 1.7778))';
    if (ratio >= 1.15) return 'min(78vw, 440px)';
    if (ratio >= 0.92) return 'min(72vw, 360px)';
    if (ratio >= 0.72) return 'min(72vw, 340px)';
    if (ratio >= 0.58) return 'min(70vw, 324px)';
    return `min(66vw, calc(72dvh * ${ratio.toFixed(4)}), 310px)`;
  }, [spec.widthRatio, spec.heightRatio, isFullscreen]);

  const l1 = state.layers.l1;
  const l2 = state.layers.l2;
  const l3 = state.layers.l3;
  const l4 = state.layers.l4;
  const pureMode = Boolean(state.craft.pureMode);

  const getLayerStateClass = (id: ExplodedLayerId) => {
    if (!exploded || !focusedLayer) return '';
    return focusedLayer === id ? 'card-layer-focused' : 'card-layer-dimmed';
  };

  const getZTagClass = (id: ExplodedLayerId) => {
    if (!exploded || !focusedLayer) return 'z-tag';
    return focusedLayer === id ? 'z-tag z-tag-active' : 'z-tag z-tag-dimmed';
  };

  const handleToggleLayerFocus = (id: ExplodedLayerId) => {
    onSelectFocusedLayer(focusedLayer === id ? null : id);
  };

  const slabZ = zDepths.l1 - (exploded ? 10 : 1.5);
  const backRimZ = zDepths.l1 - (exploded ? 16 : 3);
  const formatZ = (z: number) => (z > 0 ? `+${z}px` : `${z}px`);

  return (
    <main
      ref={stageRef}
      id="stage"
      data-testid="card-stage"
      data-exploded={exploded ? 'true' : 'false'}
      data-focused-layer={focusedLayer ?? 'all'}
      data-scene={state.scene}
      data-pure-mode={pureMode ? 'true' : 'false'}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('button')) {
          onBackdropClick();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer?.files?.length) {
          onDropFiles(e.dataTransfer.files);
        }
      }}
      className={`stage-backdrop scene-${state.scene} ${
        isDragOver ? 'stage-drag-over' : ''
      } relative flex-1 min-w-0 flex items-center justify-center overflow-hidden select-none`}
    >
      {/* Floating 3D Exploded Layer Switcher Bar (Apple Frosted Capsule) */}
      {exploded && (
        <div
          role="group"
          aria-label={t.stage.layerSwitcherLabel}
          className="absolute top-3.5 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100%-24px)] overflow-x-auto no-scrollbar"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="inline-flex items-center gap-1 p-1 rounded-full apple-glass-panel">
            <button
              type="button"
              aria-pressed={focusedLayer === null}
              onClick={() => onSelectFocusedLayer(null)}
              className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
                focusedLayer === null
                  ? 'apple-glass-prominent'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-white/45 dark:hover:bg-white/10'
              }`}
            >
              {t.stage.allLayers}
            </button>
            {EXPLODED_LAYERS.map((id) => {
              const active = focusedLayer === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleLayerFocus(id)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? 'apple-glass-prominent'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white/45 dark:hover:bg-white/10'
                  }`}
                >
                  {t.stage.layerShort[id]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Drag-and-Drop Overlay */}
      {isDragOver && (
        <div className="pointer-events-none absolute inset-5 z-30 rounded-2xl border-2 border-dashed border-[#1F356B] dark:border-sky-300 bg-white/45 dark:bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-6 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{t.stage.dropOverlay}</p>
        </div>
      )}

      {/* Center 4D Card Scene */}
      <div
        className="card-scene transition-transform duration-500 ease-out"
        style={{
          transform: mobileSheetOpen ? 'translateY(-15vh) scale(0.78)' : 'translateY(0) scale(1)',
        }}
      >
        <div
          ref={cardWrapperRef}
          data-testid="acrylic-card"
          className={`card-wrapper ${exploded ? 'exploded' : ''}`}
          style={{
            width: cardWidthStyle,
            aspectRatio: `${spec.widthRatio} / ${spec.heightRatio}`,
          }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            physicsRef.current.dragging = true;
            physicsRef.current.isInteracting = true;
            const rect = e.currentTarget.getBoundingClientRect();
            const next = computePointerTilt(
              e.clientX,
              e.clientY,
              rect,
              explodedRef.current,
              Boolean(focusedRef.current)
            );
            physicsRef.current.targetRotX = next.rotX;
            physicsRef.current.targetRotY = next.rotY;
            physicsRef.current.pointerX = next.pointerX;
            physicsRef.current.pointerY = next.pointerY;
          }}
        >
          {/* Dynamic Cast Shadow */}
          <div ref={shadowRef} className="card-cast-shadow" />

          {/* 3mm Acrylic Backplane Thickness Rim */}
          <div
            ref={backRimRef}
            className="acrylic-back-rim"
            style={{
              transform: `translateZ(${backRimZ}px)`,
              opacity: exploded && focusedLayer ? 0.35 : 1,
            }}
          />

          {/* Crystal-Clear Cast Acrylic Slab (no blur haze — lets ambient backdrop shine through) */}
          <div
            ref={slabRef}
            className="acrylic-slab"
            style={{
              transform: `translateZ(${slabZ}px)`,
              opacity: exploded && focusedLayer ? 0.25 : 1,
            }}
          />

          {/* 3D Extruded Acrylic Edge Thickness Slices */}
          {EDGE_SLICE_FACTORS.map((f, idx) => (
            <div
              key={f}
              ref={(el) => {
                edgeSliceRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className="acrylic-edge-slice"
              style={{
                transform: `translateZ(${(backRimZ + (zDepths.l5 - backRimZ) * f).toFixed(1)}px)`,
                opacity: exploded ? 0 : 1,
              }}
            />
          ))}

          {/* Optional Top Keychain Punch Hole */}
          {state.craft.hole && (
            <div
              data-testid="punch-hole"
              className={`punch-hole ${state.craft.grommet === 'gold' ? 'punch-hole-gold' : ''}`}
              style={{
                opacity: exploded && focusedLayer && focusedLayer !== 'l5' ? 0.15 : 1,
              }}
            />
          )}

          {/* L1: Far Atmosphere + Behind-Subject Typography */}
          <div
            ref={l1Ref}
            className={`card-layer ${getLayerStateClass('l1')}`}
            style={{ transform: `translateZ(${zDepths.l1}px)` }}
          >
            <div className="card-layer-inner">
              <div className="card-layer-content">
                {l1.visible && l1.processedUrl && (
                  <img
                    src={l1.processedUrl}
                    alt={l1.customName?.trim() || t.layers.l1Name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={LAYER_LAYOUT_SPEC.l1.stageSizeClass}
                    style={{
                      opacity: l1.opacity,
                      mixBlendMode: l1.blend,
                      transform: `translate(${l1.offsetX}px, ${l1.offsetY}px) rotate(${l1.rotation}deg) scale(${l1.scale})`,
                    }}
                  />
                )}
                {!pureMode && (
                  <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: behindSvg }} />
                )}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={focusedLayer === 'l1'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleLayerFocus('l1');
              }}
              className={getZTagClass('l1')}
              style={{ top: '82%' }}
            >
              {l1.customName?.trim() || t.layers.zTagL1} {formatZ(zDepths.l1)}
            </button>
          </div>

          {/* L2: Midground Depth Decor Behind Subject */}
          <div
            ref={l2Ref}
            className={`card-layer ${getLayerStateClass('l2')}`}
            style={{ transform: `translateZ(${zDepths.l2}px)` }}
          >
            <div className="card-layer-inner">
              <div className="card-layer-content">
                {l2.visible && l2.processedUrl && (
                  <img
                    src={l2.processedUrl}
                    alt={l2.customName?.trim() || t.layers.l2Name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={LAYER_LAYOUT_SPEC.l2.stageSizeClass}
                    style={{
                      opacity: l2.opacity,
                      mixBlendMode: l2.blend,
                      transform: `translate(${l2.offsetX}px, ${l2.offsetY}px) rotate(${l2.rotation}deg) scale(${l2.scale})`,
                    }}
                  />
                )}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={focusedLayer === 'l2'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleLayerFocus('l2');
              }}
              className={getZTagClass('l2')}
              style={{ top: '66%' }}
            >
              {l2.customName?.trim() || t.layers.zTagL2} {formatZ(zDepths.l2)}
            </button>
          </div>

          {/* L3: Primary Subject Cutout Inside Crystal Showcase Window */}
          <div
            ref={l3Ref}
            className={`card-layer ${getLayerStateClass('l3')}`}
            style={{ transform: `translateZ(${zDepths.l3}px)` }}
          >
            <div className="card-layer-inner">
              <div className="card-layer-content">
                {l3.visible && l3.processedUrl ? (
                  <img
                    src={l3.processedUrl}
                    alt={l3.customName?.trim() || t.layers.l3Name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`${LAYER_LAYOUT_SPEC.l3.stageSizeClass} character-float-shadow`}
                    style={{
                      opacity: l3.opacity,
                      mixBlendMode: l3.blend,
                      transform: `translate(${l3.offsetX}px, ${l3.offsetY}px) rotate(${l3.rotation}deg) scale(${l3.scale})`,
                    }}
                  />
                ) : !l3.sourceUrl ? (
                  <div className="pointer-events-auto flex flex-col items-center justify-center text-center px-6 gap-3">
                    <div className="w-11 h-11 rounded-xl border border-slate-900/15 bg-white/55 backdrop-blur-md flex items-center justify-center text-[#1F356B]">
                      <ImagePlus className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-800">{t.stage.emptyTitle}</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed max-w-[200px]">
                        {t.stage.emptyDesc}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full max-w-[190px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTriggerBatchUpload();
                        }}
                        className="px-3.5 py-2 rounded-full apple-glass-prominent text-xs font-medium cursor-pointer"
                      >
                        {t.stage.emptyUploadBtn}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadDefaultSample();
                        }}
                        className="px-3.5 py-1.5 rounded-full apple-glass-pill text-slate-800 dark:text-slate-100 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.stage.emptyDemoBtn}</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={focusedLayer === 'l3'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleLayerFocus('l3');
              }}
              className={getZTagClass('l3')}
              style={{ top: '50%' }}
            >
              {l3.customName?.trim() || t.layers.zTagL3} {formatZ(zDepths.l3)}
            </button>
          </div>

          {/* L4: Foreground Floating Accents & Charms */}
          <div
            ref={l4Ref}
            className={`card-layer ${getLayerStateClass('l4')}`}
            style={{ transform: `translateZ(${zDepths.l4}px)` }}
          >
            <div className="card-layer-inner">
              <div className="card-layer-content">
                {l4.visible && l4.processedUrl && (
                  <img
                    src={l4.processedUrl}
                    alt={l4.customName?.trim() || t.layers.l4Name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`${LAYER_LAYOUT_SPEC.l4.stageSizeClass} popout-fg-shadow`}
                    style={{
                      opacity: l4.opacity,
                      mixBlendMode: l4.blend,
                      transform: `translate(${l4.offsetX}px, ${l4.offsetY}px) rotate(${l4.rotation}deg) scale(${l4.scale})`,
                    }}
                  />
                )}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={focusedLayer === 'l4'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleLayerFocus('l4');
              }}
              className={getZTagClass('l4')}
              style={{ top: '34%' }}
            >
              {l4.customName?.trim() || t.layers.zTagL4} {formatZ(zDepths.l4)}
            </button>
          </div>

          {/* L5: Acrylic Glass Surface Frame, Editorial Typography, Particle FX & Optical Coating */}
          <div
            ref={l5Ref}
            className={`card-layer ${getLayerStateClass('l5')}`}
            style={{ transform: `translateZ(${zDepths.l5}px)` }}
          >
            <div className="card-layer-inner">
              <div className="card-layer-content">
                {!pureMode && (
                  <>
                    <ParticleFxOverlay
                      fx={state.craft.fx}
                      exploded={exploded}
                      tiltRef={physicsRef}
                      widthRatio={spec.widthRatio}
                      heightRatio={spec.heightRatio}
                    />
                    <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: frontSvg }} />
                    <div ref={opticalRef} className={`optical-layer coat-${state.coating}`} />
                    <div ref={frontGlassRef} className="acrylic-front-glass" />
                  </>
                )}
                {showSafeZone && !exploded && (
                  <div
                    aria-hidden="true"
                    data-testid="safe-zone-overlay"
                    className="absolute inset-0 pointer-events-none select-none overflow-hidden"
                  >
                    {spec.widthRatio < spec.heightRatio ? (
                      <>
                        {/* Phone Status Bar */}
                        <div className="absolute top-[2.6%] left-[7%] right-[7%] flex items-center justify-between text-[8px] font-semibold text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                          <span>5G</span>
                          <div className="w-10 h-1.5 rounded-full bg-black/55 border border-white/20" />
                          <span>92%</span>
                        </div>
                        {/* Lock-Screen Clock Safe Zone */}
                        <div className="absolute top-[9.5%] left-[12%] right-[12%] py-2 rounded-2xl border border-dashed border-white/55 bg-slate-950/18 backdrop-blur-[2px] flex flex-col items-center text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
                          <span className="text-[8.5px] font-medium opacity-90 tracking-wide">
                            {new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
                              month: 'short',
                              day: 'numeric',
                              weekday: 'long',
                            }).format(new Date())}
                          </span>
                          <span className="font-mono-code text-[30px] leading-none font-bold tracking-tight mt-0.5">
                            {new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            }).format(new Date())}
                          </span>
                        </div>
                        {/* Bottom Quick Actions & Home Bar */}
                        <div className="absolute bottom-[4.2%] left-[9%] right-[9%] flex items-center justify-between">
                          <div className="w-5 h-5 rounded-full bg-slate-950/35 border border-white/40" />
                          <div className="w-5 h-5 rounded-full bg-slate-950/35 border border-white/40" />
                        </div>
                        <div className="absolute bottom-[1.8%] left-1/2 -translate-x-1/2 w-[30%] h-1 rounded-full bg-white/70 shadow-sm" />
                      </>
                    ) : (
                      <>
                        {/* Desktop Left Icon Safe Strip */}
                        <div className="absolute top-[6%] bottom-[13%] left-[2.5%] w-[9%] rounded-lg border border-dashed border-white/45 bg-slate-950/15 flex flex-col items-center gap-2 pt-2">
                          <div className="w-3 h-3 rounded bg-white/45" />
                          <div className="w-3 h-3 rounded bg-white/45" />
                          <div className="w-3 h-3 rounded bg-white/45" />
                        </div>
                        {/* Bottom Windows/macOS Taskbar Safe Bar */}
                        <div className="absolute bottom-0 inset-x-0 h-[9%] border-t border-dashed border-white/55 bg-slate-950/32 backdrop-blur-[2px] px-3 flex items-center justify-between text-white">
                          <div className="w-3 h-3 rounded-sm bg-white/55" />
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-sm bg-white/65" />
                            <div className="w-3 h-3 rounded-sm bg-white/65" />
                            <div className="w-3 h-3 rounded-sm bg-white/65" />
                            <div className="w-3 h-3 rounded-sm bg-white/65" />
                          </div>
                          <span className="font-mono-code text-[8px] font-medium opacity-90">09:41</span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={focusedLayer === 'l5'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleLayerFocus('l5');
              }}
              className={getZTagClass('l5')}
              style={{ top: '18%' }}
            >
              {t.layers.zTagL5} {formatZ(zDepths.l5)}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-Left Desktop Lighting Rail & Reset Camera (Strictly Opaque High-Contrast Bar) */}
      <div className="hidden lg:flex items-center gap-3 absolute bottom-5 left-6 z-20 px-3.5 py-2 rounded-full apple-bottom-solid">
        <div className="flex items-center gap-1.5" role="group" aria-label="Ambient lighting scenes">
          {SCENE_LIST.map((sc) => {
            const active = state.scene === sc;
            return (
              <button
                key={sc}
                type="button"
                onClick={() => onSelectScene(sc)}
                aria-label={t.scenes[sc]}
                title={t.scenes[sc]}
                className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                  active
                    ? 'scale-110 ring-2 ring-[var(--apple-accent)] ring-offset-2 ring-offset-[var(--apple-bottom-solid-bg)] border-slate-900/25 dark:border-white/40'
                    : 'border-slate-900/25 dark:border-white/30 hover:scale-105'
                }`}
                style={{ backgroundColor: SCENE_META[sc].swatch }}
              />
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 pl-2.5 border-l border-slate-900/14 dark:border-white/18">
          {t.scenes[state.scene]} · {spec.mmLabel}
        </span>
        <button
          type="button"
          onClick={onResetView}
          aria-label={t.actions.resetView}
          title={t.actions.resetView}
          className="ml-0.5 w-7 h-7 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? t.actions.exitFullscreen : t.actions.fullscreen}
          title={`${isFullscreen ? t.actions.exitFullscreen : t.actions.fullscreen} (F)`}
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </main>
  );
}
