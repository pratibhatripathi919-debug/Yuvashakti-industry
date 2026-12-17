import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  Layers,
  Map as MapIcon,
  RotateCcw,
  Sun,
  Trees,
} from 'lucide-react';
import { SectorCategory } from '../data/company';
import {
  ArchitecturePresetId,
  buildApartmentTowerModel,
  buildFarmhouseEstateModel,
  buildPlottingTownshipModel,
  BuiltArchitectureScene,
} from '../three/architecturalModels';
import { createProceduralTextureSet } from '../three/proceduralTextures';

interface ThreeArchitectureShowcaseProps {
  initialPreset?: ArchitecturePresetId;
  onBookSiteVisit?: (prefill: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
  }) => void;
}

type CameraViewId = 'hero' | 'aerial' | 'front' | 'top';
type TimeOfDayId = 'morning' | 'noon' | 'golden' | 'dusk';

const PRESET_META: Record<
  ArchitecturePresetId,
  {
    label: string;
    title: string;
    specs: string;
    sector: Exclude<SectorCategory, 'all'>;
    icon: typeof Building2;
  }
> = {
  apartments: {
    label: 'G+6 Apartments',
    title: 'Yuvashakti Urban Residences (3D RCC Tower)',
    specs: 'G+6 Modular Slabs · Rooftop Solar Array · Explodable Floor Plates',
    sector: 'apartments',
    icon: Building2,
  },
  plotting: {
    label: 'Plotting Township',
    title: 'Yuvashakti Greens (Planned Plotting Layout)',
    specs: 'Cross-Axis Concrete Roads · Demarcated Plots · Central Gazebo Park',
    sector: 'plotting',
    icon: MapIcon,
  },
  farmhouses: {
    label: 'Farmhouse Estate',
    title: 'Avadh Orchard Farmhouse Pavilion',
    specs: 'Cantilevered Timber Roof · Infinity Plunge Pool · Mango Orchard Grove',
    sector: 'farmhouses',
    icon: Trees,
  },
};

const CAMERA_PRESETS: Record<
  CameraViewId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: 'Corner Hero', pos: [24, 17, 26], target: [0, 4.5, 0] },
  aerial: { label: 'Aerial Plan', pos: [28, 30, 24], target: [0, 1.5, 0] },
  front: { label: 'Front Elevation', pos: [0, 10, 32], target: [0, 5.5, 0] },
  top: { label: 'Top Masterplan', pos: [0.1, 40, 8], target: [0, 0, 0] },
};

const LIGHTING_PRESETS: Record<
  TimeOfDayId,
  {
    label: string;
    sunPos: [number, number, number];
    sunColor: number;
    sunIntensity: number;
    skyColor: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    exposure: number;
  }
> = {
  morning: {
    label: 'Morning',
    sunPos: [26, 20, 18],
    sunColor: 0xfff0d4,
    sunIntensity: 2.3,
    skyColor: 0xdbe7f5,
    hemiSky: 0xbdd7f7,
    hemiGround: 0x6b604e,
    hemiIntensity: 0.95,
    exposure: 1.08,
  },
  noon: {
    label: 'Midday',
    sunPos: [12, 34, 14],
    sunColor: 0xffffff,
    sunIntensity: 2.6,
    skyColor: 0xe6eff8,
    hemiSky: 0xd0e4fb,
    hemiGround: 0x736b5d,
    hemiIntensity: 1.05,
    exposure: 1.12,
  },
  golden: {
    label: 'Golden Hr',
    sunPos: [-28, 12, 20],
    sunColor: 0xffb86c,
    sunIntensity: 2.5,
    skyColor: 0xe8cfb8,
    hemiSky: 0xffd1a3,
    hemiGround: 0x4b3f35,
    hemiIntensity: 0.82,
    exposure: 1.05,
  },
  dusk: {
    label: 'Twilight',
    sunPos: [-22, 9, -20],
    sunColor: 0x7aa4e8,
    sunIntensity: 1.15,
    skyColor: 0x162440,
    hemiSky: 0x38578c,
    hemiGround: 0x19202e,
    hemiIntensity: 0.65,
    exposure: 1.0,
  },
};

// Module-scope reusable scratch vectors (zero per-frame GC allocation)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _targetSunPos = new THREE.Vector3();
const _targetSkyColor = new THREE.Color();

export const ThreeArchitectureShowcase: React.FC<ThreeArchitectureShowcaseProps> = ({
  initialPreset = 'apartments',
  onBookSiteVisit,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [preset, setPreset] = useState<ArchitecturePresetId>(initialPreset);
  const [cameraView, setCameraView] = useState<CameraViewId>('hero');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayId>('morning');
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);

  // Refs bridging React UI controls into the isolated WebGL instance without remounting
  const stateRef = useRef({
    preset: initialPreset as ArchitecturePresetId,
    cameraView: 'hero' as CameraViewId,
    timeOfDay: 'morning' as TimeOfDayId,
    explodeTarget: 0,
    explodeCurrent: 0,
    cameraTransitioning: false,
  });
  const actionsRef = useRef<{
    switchModel?: (id: ArchitecturePresetId) => void;
    flyTo?: (view: CameraViewId) => void;
    setLighting?: (tod: TimeOfDayId) => void;
    kickRender?: () => void;
  }>({});

  // Keyboard shortcut 'H' to collapse/expand bottom control dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.key === 'h' || e.key === 'H') &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        setDockExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Initialize Three.js WebGL scene once on mount inside stable ref container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Detect software WebGL strictly from renderer string (never userAgent)
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;

    // 2. Renderer with ACESFilmicToneMapping & SRGBColorSpace
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_PRESETS.morning.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 3. Scene, Sky Color, Horizon-Matched FogExp2, and Mandatory RoomEnvironment IBL
    const scene = new THREE.Scene();
    const initialLight = LIGHTING_PRESETS.morning;
    scene.background = new THREE.Color(initialLight.skyColor);
    scene.fog = new THREE.FogExp2(initialLight.skyColor, 0.0085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 4. Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 280);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 12;
    controls.maxDistance = 72;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // 5. Studio 3-Point Warm/Cool Lighting Rig (tight shadow frustum)
    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      initialLight.sunColor,
      initialLight.sunIntensity
    );
    sunLight.position.set(...initialLight.sunPos);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 95;
    const d = 26;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9ec5ff, 0.55);
    rimLight.position.set(-20, 14, -22);
    scene.add(rimLight);

    // 6. Expansive Natural Ground Plain (blends into horizon fog — zero boxed void!)
    const textures = createProceduralTextureSet(renderer.capabilities.getMaxAnisotropy());
    const groundGeo = new THREE.CircleGeometry(150, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      map: textures.lawnColor,
      roughness: 0.94,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // 7. Build Initial Architectural Model
    let currentBuilt: BuiltArchitectureScene | null = null;
    const mountModel = (id: ArchitecturePresetId) => {
      if (currentBuilt) {
        scene.remove(currentBuilt.root);
        currentBuilt.dispose();
        currentBuilt = null;
      }
      if (id === 'apartments') {
        currentBuilt = buildApartmentTowerModel(textures, isSoftwareGl);
      } else if (id === 'plotting') {
        currentBuilt = buildPlottingTownshipModel(textures, isSoftwareGl);
      } else {
        currentBuilt = buildFarmhouseEstateModel(textures, isSoftwareGl);
      }
      scene.add(currentBuilt.root);
      stateRef.current.preset = id;
      stateRef.current.explodeCurrent = 0;
      stateRef.current.explodeTarget = 0;
    };
    mountModel(stateRef.current.preset);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 8. On-Demand Coalesced Render Loop with Software-WebGL afterDraw Pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMoreFrames = false;

        // Smooth camera preset damping
        if (stateRef.current.cameraTransitioning) {
          const presetCam = CAMERA_PRESETS[stateRef.current.cameraView];
          _targetCamPos.set(...presetCam.pos);
          _targetLookAt.set(...presetCam.target);
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(_targetCamPos, alpha);
          controls.target.lerp(_targetLookAt, alpha);
          if (
            camera.position.distanceTo(_targetCamPos) < 0.08 &&
            controls.target.distanceTo(_targetLookAt) < 0.08
          ) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLookAt);
            stateRef.current.cameraTransitioning = false;
          } else {
            needsMoreFrames = true;
          }
        }

        // Smooth exploded floor separation damping
        if (currentBuilt && currentBuilt.floorGroups.length > 0) {
          const nextExplode = isSoftwareGl
            ? stateRef.current.explodeTarget
            : THREE.MathUtils.damp(
                stateRef.current.explodeCurrent,
                stateRef.current.explodeTarget,
                7.5,
                dt
              );
          stateRef.current.explodeCurrent = nextExplode;
          const gap = nextExplode * 1.45;
          currentBuilt.floorGroups.forEach((grp, idx) => {
            grp.position.y = currentBuilt!.baseFloorY[idx] + (idx + 1) * gap;
          });
          if (Math.abs(stateRef.current.explodeTarget - nextExplode) > 0.002) {
            needsMoreFrames = true;
          }
        }

        // Smooth sun & sky lighting transitions
        const lightCfg = LIGHTING_PRESETS[stateRef.current.timeOfDay];
        _targetSunPos.set(...lightCfg.sunPos);
        _targetSkyColor.setHex(lightCfg.skyColor);
        const lightAlpha = isSoftwareGl ? 1 : 1 - Math.exp(-5.0 * dt);
        sunLight.position.lerp(_targetSunPos, lightAlpha);
        if (scene.background instanceof THREE.Color) {
          scene.background.lerp(_targetSkyColor, lightAlpha);
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.copy(scene.background);
          }
        }
        if (sunLight.position.distanceTo(_targetSunPos) > 0.12) {
          needsMoreFrames = true;
        }

        const dampingMoved = controls.update();
        if (dampingMoved && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMoreFrames)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    // Cancel scripted camera fly-to whenever the user drags/zooms manually
    const onControlsStart = () => {
      stateRef.current.cameraTransitioning = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Wire imperative actions for React controls
    actionsRef.current = {
      switchModel: (id) => {
        mountModel(id);
        stateRef.current.cameraView = 'hero';
        stateRef.current.cameraTransitioning = true;
        requestRender();
      },
      flyTo: (view) => {
        stateRef.current.cameraView = view;
        stateRef.current.cameraTransitioning = true;
        requestRender();
      },
      setLighting: (tod) => {
        stateRef.current.timeOfDay = tod;
        const cfg = LIGHTING_PRESETS[tod];
        sunLight.color.setHex(cfg.sunColor);
        sunLight.intensity = cfg.sunIntensity;
        hemiLight.color.setHex(cfg.hemiSky);
        hemiLight.groundColor.setHex(cfg.hemiGround);
        hemiLight.intensity = cfg.hemiIntensity;
        renderer.toneMappingExposure = cfg.exposure;
        requestRender();
      },
      kickRender: () => {
        requestRender();
      },
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    // Initial draw
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      if (currentBuilt) {
        scene.remove(currentBuilt.root);
        currentBuilt.dispose();
      }
      groundGeo.dispose();
      groundMat.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSelectPreset = (id: ArchitecturePresetId) => {
    setPreset(id);
    setCameraView('hero');
    setExplodeFactor(0);
    actionsRef.current.switchModel?.(id);
  };

  const handleCameraPreset = (view: CameraViewId) => {
    setCameraView(view);
    actionsRef.current.flyTo?.(view);
  };

  const handleTimeChange = (tod: TimeOfDayId) => {
    setTimeOfDay(tod);
    actionsRef.current.setLighting?.(tod);
  };

  const handleExplodeChange = (val: number) => {
    setExplodeFactor(val);
    stateRef.current.explodeTarget = val;
    actionsRef.current.kickRender?.();
  };

  const activeMeta = PRESET_META[preset];

  return (
    <div className="relative w-full h-[calc(100vh-5rem)] min-h-[580px] bg-[#0B1C3D] overflow-hidden select-none">
      {/* Isolated Stable WebGL Canvas Container (100% Unobstructed Center) */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Architectural Title Badge (Solid rgba surface — NO backdrop-filter over WebGL) */}
      <div
        className="absolute top-4 left-4 z-10 max-w-md px-4 py-3 rounded-lg border border-white/15 text-white pointer-events-auto"
        style={{ backgroundColor: 'rgba(11, 28, 61, 0.90)' }}
      >
        <div className="text-[11px] font-mono text-amber-300">
          Yuvashakti 3D Architectural Studio · Drag to Orbit · Scroll to Zoom
        </div>
        <h1 className="text-sm sm:text-base font-bold tracking-tight mt-0.5">
          {activeMeta.title}
        </h1>
        <p className="text-[11px] text-slate-300 mt-0.5">{activeMeta.specs}</p>
      </div>

      {/* Unified Collapsible Bottom Control Dock (<= 15% viewport height, NO side panels, NO backdrop-filter) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(940px,94vw)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          aria-expanded={dockExpanded}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-md border border-b-0 border-white/20 text-[11px] font-semibold text-white cursor-pointer"
          style={{ backgroundColor: 'rgba(11, 28, 61, 0.94)' }}
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
              Hide Controls (H)
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-300" />
              Show 3D Controls (H)
            </>
          )}
        </button>

        {dockExpanded && (
          <div
            className="pointer-events-auto w-full rounded-lg border border-white/15 px-4 py-3 text-white shadow-xl space-y-2.5"
            style={{ backgroundColor: 'rgba(11, 28, 61, 0.94)' }}
          >
            {/* Row 1: Architectural Model Switcher + Primary Site Visit Action */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="3D Architectural Models">
                {(Object.keys(PRESET_META) as ArchitecturePresetId[]).map((id) => {
                  const Icon = PRESET_META[id].icon;
                  const active = preset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectPreset(id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-amber-300 text-[#0B1C3D]'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {PRESET_META[id].label}
                    </button>
                  );
                })}
              </div>

              {onBookSiteVisit && (
                <button
                  type="button"
                  onClick={() =>
                    onBookSiteVisit({
                      sector: activeMeta.sector,
                      projectTitle: activeMeta.title,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#144B9C] border border-white/20 rounded cursor-pointer whitespace-nowrap"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-amber-300" />
                  Book Site Visit
                </button>
              )}
            </div>

            {/* Row 2: Camera Angles, Sun Time-of-Day, and Exploded Floors Slider */}
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px]">
              {/* Camera Views */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400 font-medium mr-1">Camera:</span>
                {(Object.keys(CAMERA_PRESETS) as CameraViewId[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleCameraPreset(v)}
                    className={`px-2 py-1 rounded font-medium transition-colors cursor-pointer ${
                      cameraView === v
                        ? 'bg-white text-[#0B1C3D]'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {CAMERA_PRESETS[v].label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleCameraPreset('hero')}
                  title="Reset Camera"
                  className="p-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Sun Time-of-Day */}
              <div className="flex flex-wrap items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                {(Object.keys(LIGHTING_PRESETS) as TimeOfDayId[]).map((tod) => (
                  <button
                    key={tod}
                    type="button"
                    onClick={() => handleTimeChange(tod)}
                    className={`px-2 py-1 rounded font-medium transition-colors cursor-pointer ${
                      timeOfDay === tod
                        ? 'bg-amber-300 text-[#0B1C3D]'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {LIGHTING_PRESETS[tod].label}
                  </button>
                ))}
              </div>

              {/* Exploded RCC Floor Plate Slider (for G+6 Apartments Tower) */}
              {preset === 'apartments' && (
                <div className="flex items-center gap-2 min-w-[180px]">
                  <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <label htmlFor="explode-floors" className="text-slate-300 whitespace-nowrap">
                    Floors:
                  </label>
                  <input
                    id="explode-floors"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explodeFactor}
                    onChange={(e) => handleExplodeChange(Number(e.target.value))}
                    className="w-24 accent-amber-300 cursor-pointer"
                  />
                  <span className="font-mono tabular-nums text-amber-300 w-8 text-right">
                    {Math.round(explodeFactor * 100)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
