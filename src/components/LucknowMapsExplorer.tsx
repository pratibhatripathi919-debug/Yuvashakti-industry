// Modern React Google Maps Platform Explorer using @vis.gl/react-google-maps
// Uses Places API (New) Place.searchByText, Routes API Route.computeRoutes, and AdvancedMarker
// Docs: https://developers.google.com/maps/documentation/javascript?utm_campaign=gmp_mcp_codeassist_v1_aistudio

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  CalendarCheck,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Search,
} from 'lucide-react';
import { COMPANY_INFO, SectorCategory } from '../data/company';
import { DynamicProject } from '../services/firestoreService';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface GmpLatLng {
  lat(): number;
  lng(): number;
}

interface GmpLatLngBounds {
  extend(point: LatLngLiteral): void;
}

interface GmpCoreLibrary {
  LatLngBounds: new () => GmpLatLngBounds;
}

interface GmpPolyline {
  setOptions(opts: { strokeColor?: string; strokeWeight?: number; strokeOpacity?: number }): void;
  setMap(map: unknown): void;
}

interface GmpPlaceResult {
  id?: string;
  displayName?: string;
  formattedAddress?: string;
  location?: GmpLatLng;
}

interface GmpPlacesLibrary {
  Place: {
    searchByText(request: {
      textQuery: string;
      fields: string[];
      maxResultCount?: number;
      locationBias?: { center: LatLngLiteral; radius: number };
      region?: string;
      language?: string;
    }): Promise<{ places?: GmpPlaceResult[] }>;
  };
}

interface GmpRouteResult {
  createPolylines(): GmpPolyline[];
  distanceMeters?: number;
  durationMillis?: number;
  viewport?: GmpLatLngBounds;
}

interface GmpRoutesLibrary {
  Route: {
    computeRoutes(request: {
      origin: string | LatLngLiteral;
      destination: string | LatLngLiteral;
      travelMode: 'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT';
      fields: string[];
    }): Promise<{ routes?: GmpRouteResult[] }>;
  };
}

interface ResolvedLocation {
  id: string;
  label: string;
  kind: 'office' | 'project' | 'nearby';
  subtitle: string;
  queryAddress: string;
  position: LatLngLiteral;
  formattedAddress: string;
  sector?: Exclude<SectorCategory, 'all'>;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  originLabel: string;
  destinationLabel: string;
}

interface LucknowMapsExplorerProps {
  projects?: DynamicProject[];
  onBookSiteVisit?: (prefill: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
  }) => void;
  compact?: boolean;
}

function isQuotaError(err: unknown): boolean {
  const text = String(err ?? '');
  return (
    text.includes('429') ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceeded')
  );
}

interface MarkerItemProps {
  item: ResolvedLocation;
  selected: boolean;
  onSelect: (item: ResolvedLocation) => void;
  onCloseInfo: () => void;
  onRouteTo: (item: ResolvedLocation) => void;
  onBookSiteVisit?: (prefill: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
  }) => void;
}

const LocationAdvancedMarker: React.FC<MarkerItemProps> = ({
  item,
  selected,
  onSelect,
  onCloseInfo,
  onRouteTo,
  onBookSiteVisit,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const pinStyle =
    item.kind === 'office'
      ? { background: '#0B1C3D', borderColor: '#FCD34D', glyphColor: '#FCD34D' }
      : item.kind === 'project'
      ? { background: '#0E3A7A', borderColor: '#FFFFFF', glyphColor: '#FFFFFF' }
      : { background: '#047857', borderColor: '#ECFDF5', glyphColor: '#FFFFFF' };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={item.position}
        title={item.label}
        onClick={() => onSelect(item)}
      >
        <Pin
          background={pinStyle.background}
          borderColor={pinStyle.borderColor}
          glyphColor={pinStyle.glyphColor}
          scale={selected ? 1.25 : item.kind === 'nearby' ? 0.9 : 1.08}
        />
      </AdvancedMarker>

      {selected && marker && (
        <InfoWindow anchor={marker} maxWidth={280} onCloseClick={onCloseInfo}>
          <div className="p-1 space-y-2 text-slate-900">
            <div className="text-[11px] font-semibold text-[#0E3A7A] uppercase tracking-wide">
              {item.kind === 'office'
                ? 'Yuvashakti Office'
                : item.kind === 'project'
                ? 'Project Corridor'
                : 'Nearby Landmark'}
            </div>
            <div className="text-sm font-bold leading-snug">{item.label}</div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.formattedAddress}</p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onRouteTo(item)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded cursor-pointer"
              >
                <Navigation className="w-3 h-3" />
                Directions
              </button>
              {item.kind !== 'nearby' && onBookSiteVisit && (
                <button
                  type="button"
                  onClick={() =>
                    onBookSiteVisit({
                      sector: item.sector,
                      projectTitle: item.kind === 'project' ? item.label : 'Lucknow Office Visit',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                >
                  <CalendarCheck className="w-3 h-3" />
                  Site Visit
                </button>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface InnerMapWorkspaceProps {
  targets: {
    id: string;
    label: string;
    kind: 'office' | 'project';
    subtitle: string;
    queryAddress: string;
    sector?: Exclude<SectorCategory, 'all'>;
  }[];
  onBookSiteVisit?: (prefill: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
  }) => void;
  compact?: boolean;
}

const NEARBY_CATEGORIES = [
  { id: 'hospital', label: 'Hospitals', query: 'hospitals near' },
  { id: 'school', label: 'Schools', query: 'schools near' },
  { id: 'metro', label: 'Metro Stations', query: 'Lucknow metro station near' },
  { id: 'park', label: 'Parks', query: 'parks near' },
] as const;

const InnerMapWorkspace: React.FC<InnerMapWorkspaceProps> = ({
  targets,
  onBookSiteVisit,
  compact,
}) => {
  const map = useMap();
  const coreLib = useMapsLibrary('core') as unknown as GmpCoreLibrary | null;
  const placesLib = useMapsLibrary('places') as unknown as GmpPlacesLibrary | null;
  const routesLib = useMapsLibrary('routes') as unknown as GmpRoutesLibrary | null;
  const loadingStatus = useApiLoadingStatus();

  const [locations, setLocations] = useState<ResolvedLocation[]>([]);
  const [nearbyPlaces, setNearbyPlaces] = useState<ResolvedLocation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [activeNearbyCat, setActiveNearbyCat] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  // Route State (Routes API via Route.computeRoutes)
  const [originInput, setOriginInput] = useState('Charbagh Railway Station, Lucknow');
  const [routeDestinationId, setRouteDestinationId] = useState<string>('office-hq');
  const [routeTriggerKey, setRouteTriggerKey] = useState<string>('');
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);

  // Refs for imperative polylines and strict request deduplication
  const polylinesRef = useRef<GmpPolyline[]>([]);
  const resolvedTargetsKeyRef = useRef<string | null>(null);
  const lastRouteKeyRef = useRef<string | null>(null);
  const targetsRef = useRef(targets);
  targetsRef.current = targets;

  const targetsKey = useMemo(
    () => targets.map((t) => `${t.id}:${t.queryAddress}`).join('|'),
    [targets]
  );

  // Resolve official Yuvashakti addresses & project corridors live via Places API (New)
  useEffect(() => {
    if (!placesLib || !targetsKey) return;
    if (resolvedTargetsKeyRef.current === targetsKey) return;

    let cancelled = false;
    setResolving(true);
    setMapError(null);

    const resolveAll = async () => {
      const results: ResolvedLocation[] = [];
      for (const target of targetsRef.current) {
        if (cancelled) return;
        try {
          const response = await placesLib.Place.searchByText({
            textQuery: target.queryAddress,
            fields: ['displayName', 'formattedAddress', 'location'],
            maxResultCount: 1,
            region: 'in',
            language: 'en',
          });
          const place = response.places?.[0];
          if (place?.location) {
            results.push({
              id: target.id,
              label: target.label,
              kind: target.kind,
              subtitle: target.subtitle,
              queryAddress: target.queryAddress,
              position: {
                lat: place.location.lat(),
                lng: place.location.lng(),
              },
              formattedAddress: place.formattedAddress || target.queryAddress,
              sector: target.sector,
            });
          }
        } catch (err) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            if (!cancelled) {
              setMapError('Unable to load live map locations due to API quota limits.');
            }
            break;
          }
        }
      }

      if (cancelled) return;
      resolvedTargetsKeyRef.current = targetsKey;
      setLocations(results);
      setResolving(false);

      if (results.length > 0) {
        setSelectedId((prev) => prev || results[0].id);
        setRouteDestinationId((prev) =>
          results.some((r) => r.id === prev) ? prev : results[0].id
        );
      }
    };

    resolveAll();
    return () => {
      cancelled = true;
    };
  }, [placesLib, targetsKey]);

  // Fit bounds when resolved locations become available
  useEffect(() => {
    if (!map || !coreLib || locations.length === 0) return;
    const bounds = new coreLib.LatLngBounds();
    locations.forEach((loc) => bounds.extend(loc.position));
    if (locations.length === 1) {
      map.setCenter(locations[0].position);
      map.setZoom(14);
    } else {
      map.fitBounds(bounds as never, 64);
    }
  }, [map, coreLib, locations]);

  // Compute Driving Route using modern Routes API (Route.computeRoutes)
  useEffect(() => {
    if (!routeTriggerKey || !routesLib || !map) return;
    if (lastRouteKeyRef.current === routeTriggerKey) return;

    const dest = locations.find((l) => l.id === routeDestinationId);
    const trimmedOrigin = originInput.trim();
    if (!dest || !trimmedOrigin) return;

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    setRouteLoading(true);
    setRouteError(null);

    const request = {
      origin: trimmedOrigin,
      destination: dest.position,
      travelMode: 'DRIVING' as const,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    routesLib.Route.computeRoutes(request)
      .then(({ routes }) => {
        if (cancelled) return;
        lastRouteKeyRef.current = routeTriggerKey;
        setRouteLoading(false);

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          setRouteSummary(null);
          setRouteError('No driving route found for that starting point.');
          return;
        }

        const created = primaryRoute.createPolylines();
        created.forEach((line: GmpPolyline) => {
          line.setOptions({
            strokeColor: '#0E3A7A',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          line.setMap(map);
        });
        polylinesRef.current = created;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport as never, 60);
        }

        setRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          originLabel: trimmedOrigin,
          destinationLabel: dest.label,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastRouteKeyRef.current = routeTriggerKey;
        setRouteLoading(false);
        setRouteSummary(null);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          setRouteError('Route calculation paused due to API quota limits.');
        } else {
          setRouteError('Unable to compute route from that address. Try a Lucknow landmark.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [routeTriggerKey, routesLib, map, locations, routeDestinationId, originInput]);

  // Clean up imperative polylines on unmount
  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  const selectedLocation =
    locations.find((l) => l.id === selectedId) ||
    nearbyPlaces.find((l) => l.id === selectedId) ||
    null;

  const focusLocation = useCallback(
    (loc: ResolvedLocation) => {
      setSelectedId(loc.id);
      if (map) {
        map.panTo(loc.position);
        map.setZoom(14);
      }
    },
    [map]
  );

  const handleNearbySearch = async (categoryId: string, queryPrefix: string) => {
    if (!placesLib) return;
    const anchor =
      locations.find((l) => l.id === selectedId) || locations[0];
    if (!anchor) return;

    if (activeNearbyCat === categoryId) {
      setActiveNearbyCat(null);
      setNearbyPlaces([]);
      return;
    }

    setActiveNearbyCat(categoryId);
    setNearbyLoading(true);
    try {
      const response = await placesLib.Place.searchByText({
        textQuery: `${queryPrefix} ${anchor.formattedAddress}`,
        fields: ['id', 'displayName', 'formattedAddress', 'location'],
        maxResultCount: 5,
        locationBias: {
          center: anchor.position,
          radius: 4500,
        },
        region: 'in',
        language: 'en',
      });
      const found: ResolvedLocation[] = (response.places ?? [])
        .filter((p: GmpPlaceResult) => Boolean(p.location))
        .map((p: GmpPlaceResult, idx: number) => ({
          id: `nearby-${categoryId}-${p.id || idx}`,
          label: p.displayName || 'Nearby Landmark',
          kind: 'nearby',
          subtitle: categoryId,
          queryAddress: p.formattedAddress || '',
          position: {
            lat: p.location!.lat(),
            lng: p.location!.lng(),
          },
          formattedAddress: p.formattedAddress || 'Lucknow, Uttar Pradesh',
        }));
      setNearbyPlaces(found);
      if (map && coreLib && found.length > 0) {
        const bounds = new coreLib.LatLngBounds();
        bounds.extend(anchor.position);
        found.forEach((f) => bounds.extend(f.position));
        map.fitBounds(bounds as never, 56);
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setNearbyPlaces([]);
    } finally {
      setNearbyLoading(false);
    }
  };

  const handleComputeRouteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originInput.trim()) return;
    setRouteTriggerKey(`${originInput.trim()}=>${routeDestinationId}@${Date.now()}`);
  };

  const handleClearRoute = () => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    setRouteSummary(null);
    setRouteError(null);
    setRouteTriggerKey('');
    lastRouteKeyRef.current = null;
  };

  const handleRouteToMarker = (item: ResolvedLocation) => {
    if (item.kind !== 'nearby') {
      setRouteDestinationId(item.id);
      setRouteTriggerKey(`${originInput.trim()}=>${item.id}@${Date.now()}`);
    }
  };

  const hasApiFailure =
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Directory, Connectivity & Directions Sidebar */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-5">
        <div className="space-y-5">
          {/* Offices & Active Sites */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Lucknow Offices & Corridors
              </h3>
              {resolving && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0E3A7A]" />}
            </div>

            {locations.length === 0 && !resolving ? (
              <p className="text-xs text-slate-500">
                {mapError || 'Loading live map pins via Google Maps Platform...'}
              </p>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {locations.map((loc) => {
                  const active = selectedId === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => focusLocation(loc)}
                      className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F0F5FF] border-[#0E3A7A]'
                          : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {loc.kind === 'office' ? (
                          <Building2 className="w-4 h-4 text-[#0B1C3D] shrink-0 mt-0.5" />
                        ) : (
                          <MapPin className="w-4 h-4 text-[#0E3A7A] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {loc.label}
                          </div>
                          <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                            {loc.formattedAddress}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Nearby Neighbourhood Connectivity */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#0E3A7A]" />
                Nearby Connectivity
              </div>
              {nearbyLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0E3A7A]" />}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NEARBY_CATEGORIES.map((cat) => {
                const active = activeNearbyCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={locations.length === 0 || nearbyLoading}
                    onClick={() => handleNearbySearch(cat.id, cat.query)}
                    className={`px-2.5 py-1.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            {nearbyPlaces.length > 0 && (
              <p className="text-[11px] text-emerald-800">
                Showing {nearbyPlaces.length} live nearby places in green pins.
              </p>
            )}
          </div>

          {/* Live Driving Directions (Routes API) */}
          <form
            onSubmit={handleComputeRouteSubmit}
            className="pt-4 border-t border-slate-200 space-y-3"
          >
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <RouteIcon className="w-3.5 h-3.5 text-[#0E3A7A]" />
              Plan Driving Route to Office / Site
            </div>

            <div className="space-y-1">
              <label htmlFor="gmp-origin" className="block text-[11px] font-medium text-slate-600">
                Starting Point
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  id="gmp-origin"
                  type="text"
                  value={originInput}
                  onChange={(e) => setOriginInput(e.target.value)}
                  placeholder="Enter Lucknow landmark or address"
                  className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="gmp-dest" className="block text-[11px] font-medium text-slate-600">
                Destination
              </label>
              <select
                id="gmp-dest"
                value={routeDestinationId}
                onChange={(e) => setRouteDestinationId(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
              >
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={routeLoading || locations.length === 0}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md cursor-pointer"
              >
                {routeLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Navigation className="w-3.5 h-3.5" />
                )}
                Calculate Route
              </button>
              {routeSummary && (
                <button
                  type="button"
                  onClick={handleClearRoute}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {routeError && (
              <p className="text-[11px] font-medium text-red-700" role="alert">
                {routeError}
              </p>
            )}

            {routeSummary && (
              <div className="p-3 bg-[#F0F5FF] border border-[#0E3A7A]/20 rounded-md space-y-1 text-xs">
                <div className="font-semibold text-[#0B1C3D]">
                  Live Route to {routeSummary.destinationLabel}
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums text-slate-800">
                  <span>{(routeSummary.distanceMeters / 1000).toFixed(1)} km</span>
                  <span aria-hidden="true">·</span>
                  <span>{Math.max(1, Math.round(routeSummary.durationMillis / 60000))} mins</span>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Navy: Offices · Blue: Projects · Green: Nearby</span>
        </div>
      </div>

      {/* Right Interactive Google Map Canvas (Explicit CSS Height — CF2) */}
      <div className="lg:col-span-8 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden relative">
        {hasApiFailure ? (
          <div className="h-[460px] lg:h-[560px] flex flex-col items-center justify-center p-8 text-center space-y-2 bg-[#F8FAFC]">
            <MapPin className="w-8 h-8 text-slate-400" />
            <div className="text-sm font-bold text-slate-900">Unable to load Google Maps</div>
            <p className="text-xs text-slate-600 max-w-md">
              Please verify network connectivity or API key configuration for{' '}
              {COMPANY_INFO.registeredAddress}.
            </p>
          </div>
        ) : (
          <div className={compact ? 'w-full h-[460px]' : 'w-full h-[500px] lg:h-[580px]'}>
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={{ lat: 26.85, lng: 80.95 }}
              defaultZoom={11}
              gestureHandling="greedy"
              streetViewControl={true}
              mapTypeControl={true}
              fullscreenControl={true}
              internalUsageAttributionIds={ATTRIBUTION_IDS}
              className="w-full h-full"
            >
              {locations.map((loc) => (
                <LocationAdvancedMarker
                  key={loc.id}
                  item={loc}
                  selected={selectedLocation?.id === loc.id}
                  onSelect={focusLocation}
                  onCloseInfo={() => setSelectedId(null)}
                  onRouteTo={handleRouteToMarker}
                  onBookSiteVisit={onBookSiteVisit}
                />
              ))}

              {nearbyPlaces.map((place) => (
                <LocationAdvancedMarker
                  key={place.id}
                  item={place}
                  selected={selectedLocation?.id === place.id}
                  onSelect={focusLocation}
                  onCloseInfo={() => setSelectedId(null)}
                  onRouteTo={handleRouteToMarker}
                />
              ))}
            </GoogleMap>
          </div>
        )}
      </div>
    </div>
  );
};

export const LucknowMapsExplorer: React.FC<LucknowMapsExplorerProps> = ({
  projects = [],
  onBookSiteVisit,
  compact = false,
}) => {
  const targets = useMemo(() => {
    const baseTargets: InnerMapWorkspaceProps['targets'] = [
      {
        id: 'office-hq',
        label: 'Registered Office — Vibhuti Khand, Gomtinagar',
        kind: 'office',
        subtitle: 'Corporate Headquarters (RoC Kanpur)',
        queryAddress: COMPANY_INFO.registeredAddress,
      },
      {
        id: 'office-gst',
        label: 'Principal Place of Business — Mansarovar',
        kind: 'office',
        subtitle: `GSTIN ${COMPANY_INFO.gstin}`,
        queryAddress: 'Mansarovar Yojna, Kanpur Road, Lucknow, Uttar Pradesh',
      },
    ];

    const projectTargets = projects.slice(0, 4).map((p) => ({
      id: `prj-${p.id}`,
      label: p.title,
      kind: 'project' as const,
      subtitle: `${p.status} · ${p.areaRange}`,
      queryAddress: `${p.location}, Uttar Pradesh`,
      sector: p.sector,
    }));

    return [...baseTargets, ...projectTargets];
  }, [projects]);

  if (!MAPS_API_KEY) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E3A7A]">
            <Building2 className="w-4 h-4" />
            Registered Office (RoC Kanpur)
          </div>
          <div className="text-base font-bold text-slate-900">
            Vibhuti Khand, Gomtinagar, Lucknow
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">{COMPANY_INFO.registeredAddress}</p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              COMPANY_INFO.registeredAddress
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3A7A] hover:underline"
          >
            <Navigation className="w-3.5 h-3.5" />
            Open Directions in Google Maps
          </a>
        </div>

        <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E3A7A]">
            <MapPin className="w-4 h-4" />
            Principal Place of Business (GST)
          </div>
          <div className="text-base font-bold text-slate-900">
            Mansarovar, Lucknow
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {COMPANY_INFO.principalPlaceOfBusiness}
          </p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              'Mansarovar Yojna, Lucknow, Uttar Pradesh'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3A7A] hover:underline"
          >
            <Navigation className="w-3.5 h-3.5" />
            Open Directions in Google Maps
          </a>
        </div>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker', 'places', 'routes']}
      language="en"
      region="IN"
    >
      <InnerMapWorkspace
        targets={targets}
        onBookSiteVisit={onBookSiteVisit}
        compact={compact}
      />
    </APIProvider>
  );
};
