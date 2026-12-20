import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Eye,
  EyeOff,
  GitBranch,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AtlasProjectState,
  MapMarker,
  MapRoute,
  MapScale,
  SchematicMap,
  SectionId,
} from '../types/atlas';
import { createId } from '../utils/storage';
import { CanonStatusSelect } from './CanonStatusControl';

interface SchematicMapsViewProps {
  project: AtlasProjectState;
  selectedId?: string;
  onSelectId: (id: string) => void;
  onUpdateMaps: (
    maps: SchematicMap[],
    revisionInfo?: { itemId: string; itemTitle: string; summary: string; previous: SchematicMap }
  ) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
}

const SCALE_LABELS: Record<MapScale, string> = {
  mundo: 'Mundo',
  continente: 'Continente',
  region: 'Región',
  asentamiento: 'Asentamiento',
  edificio: 'Edificio',
};

export const SchematicMapsView: React.FC<SchematicMapsViewProps> = ({
  project,
  selectedId,
  onSelectId,
  onUpdateMaps,
  onNavigate,
}) => {
  const activeMap =
    project.maps.find((m) => m.id === selectedId) || project.maps[0] || null;

  const [viewMode, setViewMode] = useState<'esquema' | 'conexiones'>('esquema');
  const [tool, setTool] = useState<'select' | 'add_marker'>('select');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string>('');
  const [draggingMarkerId, setDraggingMarkerId] = useState<string | null>(null);

  // Route creation state
  const [routeFrom, setRouteFrom] = useState('');
  const [routeTo, setRouteTo] = useState('');
  const [routeLabel, setRouteLabel] = useState('');
  const [routeDistLabel, setRouteDistLabel] = useState('');
  const [routeDistKm, setRouteDistKm] = useState('');
  const [routeTimeLabel, setRouteTimeLabel] = useState('');
  const [routeTimeHours, setRouteTimeHours] = useState('');
  const [routeError, setRouteError] = useState('');

  // Layer creation state
  const [newLayerName, setNewLayerName] = useState('');

  const svgRef = useRef<SVGSVGElement | null>(null);

  const updateActiveMap = (
    updater: (map: SchematicMap) => SchematicMap,
    revisionSummary?: string
  ) => {
    if (!activeMap) return;
    const updated = { ...updater(activeMap), updatedAt: new Date().toISOString() };
    onUpdateMaps(
      project.maps.map((m) => (m.id === activeMap.id ? updated : m)),
      revisionSummary
        ? {
            itemId: activeMap.id,
            itemTitle: activeMap.name,
            summary: revisionSummary,
            previous: activeMap,
          }
        : undefined
    );
  };

  const handleCreateMap = () => {
    const newMap: SchematicMap = {
      id: createId('map'),
      name: `Nuevo mapa ${project.maps.length + 1}`,
      scale: 'region',
      orientation: 'Norte arriba (sin fijar)',
      scaleNote: 'Escala aproximada por definir',
      notes: 'Mapa esquemático vacío. Coloca marcadores y rutas manualmente.',
      layers: [
        { id: createId('lay'), name: 'Terreno', color: '#3E6B48', visible: true },
        { id: createId('lay'), name: 'Asentamientos', color: '#2548B5', visible: true },
        { id: createId('lay'), name: 'Rutas', color: '#8C6239', visible: true },
        { id: createId('lay'), name: 'Zonas desconocidas', color: '#6E5A82', visible: true },
      ],
      markers: [],
      routes: [],
      updatedAt: new Date().toISOString(),
    };
    onUpdateMaps([...project.maps, newMap]);
    onSelectId(newMap.id);
    setSelectedMarkerId('');
  };

  const getSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 500, y: 280 };
    const rect = svg.getBoundingClientRect();
    const x = Math.max(48, Math.min(952, ((clientX - rect.left) / rect.width) * 1000));
    const y = Math.max(40, Math.min(510, ((clientY - rect.top) / rect.height) * 560));
    return { x: Math.round(x), y: Math.round(y) };
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (tool !== 'add_marker' || !activeMap) return;
    const { x, y } = getSvgCoords(e.clientX, e.clientY);
    const defaultLayer = activeMap.layers.find((l) => l.visible) || activeMap.layers[0];
    const mk: MapMarker = {
      id: createId('mk'),
      label: `[Lugar ${activeMap.markers.length + 1}]`,
      x,
      y,
      layerId: defaultLayer?.id || 'default',
      notes: '',
      status: 'PROPUESTA',
    };
    updateActiveMap((m) => ({ ...m, markers: [...m.markers, mk] }));
    setSelectedMarkerId(mk.id);
    setTool('select');
  };

  const handleAddMarkerCenter = () => {
    if (!activeMap) return;
    const defaultLayer = activeMap.layers.find((l) => l.visible) || activeMap.layers[0];
    const offset = (activeMap.markers.length % 5) * 40;
    const mk: MapMarker = {
      id: createId('mk'),
      label: `[Lugar ${activeMap.markers.length + 1}]`,
      x: 340 + offset,
      y: 250 + (offset % 90),
      layerId: defaultLayer?.id || 'default',
      notes: '',
      status: 'PROPUESTA',
    };
    updateActiveMap((m) => ({ ...m, markers: [...m.markers, mk] }));
    setSelectedMarkerId(mk.id);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingMarkerId || !activeMap) return;
    const { x, y } = getSvgCoords(e.clientX, e.clientY);
    updateActiveMap((m) => ({
      ...m,
      markers: m.markers.map((mk) => (mk.id === draggingMarkerId ? { ...mk, x, y } : mk)),
    }));
  };

  const handleCreateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMap) return;
    if (!routeFrom || !routeTo || routeFrom === routeTo) {
      setRouteError('Elige dos marcadores distintos para registrar una ruta o conexión.');
      return;
    }
    setRouteError('');
    const routeLayer =
      activeMap.layers.find((l) => l.name.toLowerCase().includes('ruta')) || activeMap.layers[0];
    const rt: MapRoute = {
      id: createId('rt'),
      fromMarkerId: routeFrom,
      toMarkerId: routeTo,
      label: routeLabel.trim() || 'Conexión sin nombre',
      distanceKm: routeDistKm === '' ? null : Number(routeDistKm),
      distanceLabel: routeDistLabel.trim() || (routeDistKm ? `${routeDistKm} km` : 'Por definir'),
      travelTimeHours: routeTimeHours === '' ? null : Number(routeTimeHours),
      travelTimeLabel:
        routeTimeLabel.trim() || (routeTimeHours ? `${routeTimeHours} h` : 'Por definir'),
      layerId: routeLayer?.id || 'default',
      notes: '',
    };
    updateActiveMap((m) => ({ ...m, routes: [...m.routes, rt] }));
    setRouteLabel('');
    setRouteDistLabel('');
    setRouteDistKm('');
    setRouteTimeLabel('');
    setRouteTimeHours('');
  };

  const selectedMarker =
    activeMap?.markers.find((m) => m.id === selectedMarkerId) || activeMap?.markers[0] || null;

  const visibleLayerIds = new Set(
    (activeMap?.layers || []).filter((l) => l.visible).map((l) => l.id)
  );

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Map Selector */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl font-semibold text-[#181A1F]">
            Mapas esquemáticos
          </h2>
          <p className="text-xs text-[#5A606B]">
            Coloca lugares, mueve marcadores manualmente, organiza capas y revisa distancias en la tabla de conexiones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Seleccionar mapa"
            value={activeMap?.id || ''}
            onChange={(e) => {
              onSelectId(e.target.value);
              setSelectedMarkerId('');
            }}
            className="h-9 rounded-md border border-[#E2E2DC] bg-white px-2.5 text-xs font-medium text-[#181A1F]"
          >
            {project.maps.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({SCALE_LABELS[m.scale]})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCreateMap}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo mapa
          </button>
        </div>
      </div>

      {!activeMap ? (
        <div className="rounded-xl border border-dashed border-[#D8D8D0] p-10 text-center space-y-3">
          <p className="text-sm text-[#5A606B]">No hay mapas esquemáticos todavía.</p>
          <button
            type="button"
            onClick={handleCreateMap}
            className="rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white"
          >
            Crear primer mapa
          </button>
        </div>
      ) : (
        <>
          {/* Map metadata row */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E2DC] bg-white p-4 sm:grid-cols-4">
            <div>
              <label htmlFor="map-name" className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Nombre del mapa
              </label>
              <input
                id="map-name"
                type="text"
                value={activeMap.name}
                onChange={(e) => updateActiveMap((m) => ({ ...m, name: e.target.value }))}
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs font-medium text-[#181A1F]"
              />
            </div>
            <div>
              <label htmlFor="map-scale" className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Escala
              </label>
              <select
                id="map-scale"
                value={activeMap.scale}
                onChange={(e) =>
                  updateActiveMap((m) => ({ ...m, scale: e.target.value as MapScale }))
                }
                className="h-8 w-full rounded border border-[#E2E2DC] bg-white px-2 text-xs text-[#181A1F]"
              >
                {(Object.keys(SCALE_LABELS) as MapScale[]).map((s) => (
                  <option key={s} value={s}>
                    {SCALE_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="map-orientation" className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Orientación
              </label>
              <input
                id="map-orientation"
                type="text"
                value={activeMap.orientation}
                onChange={(e) => updateActiveMap((m) => ({ ...m, orientation: e.target.value }))}
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs text-[#181A1F]"
              />
            </div>
            <div>
              <label htmlFor="map-scale-note" className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Escala aproximada / distancias
              </label>
              <input
                id="map-scale-note"
                type="text"
                value={activeMap.scaleNote}
                onChange={(e) => updateActiveMap((m) => ({ ...m, scaleNote: e.target.value }))}
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs text-[#181A1F]"
              />
            </div>
          </div>

          {/* View Switch & Canvas Tools */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1" role="tablist" aria-label="Vista del mapa">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'esquema'}
                onClick={() => setViewMode('esquema')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  viewMode === 'esquema' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
                }`}
              >
                Editor esquemático
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'conexiones'}
                onClick={() => setViewMode('conexiones')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  viewMode === 'conexiones' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
                }`}
              >
                Vista textual de conexiones ({activeMap.routes.length})
              </button>
            </div>

            {viewMode === 'esquema' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTool(tool === 'add_marker' ? 'select' : 'add_marker')}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    tool === 'add_marker'
                      ? 'border-[#2548B5] bg-[#F0F2F9] text-[#2548B5]'
                      : 'border-[#E2E2DC] bg-white text-[#181A1F] hover:bg-[#FAF9F7]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {tool === 'add_marker' ? 'Haz clic en el lienzo…' : 'Colocar marcador con clic'}
                </button>
                <button
                  type="button"
                  onClick={handleAddMarkerCenter}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Añadir marcador
                </button>
              </div>
            )}
          </div>

          {viewMode === 'esquema' ? (
            <div className="space-y-5">
              {/* Interactive SVG Schematic Canvas (full width of center workspace) */}
              <div className="space-y-4">
                <div className="rounded-xl border border-[#E2E2DC] bg-[#FCFCFA] overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[#EFEFE9] px-4 py-2.5 text-xs text-[#5A606B]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#181A1F]">
                      <Compass className="h-3.5 w-3.5 text-[#5A606B] shrink-0" aria-hidden="true" />
                      {activeMap.orientation || 'Sin orientación definida'}
                    </span>
                    <span className="tabular-nums">
                      Arrastra cualquier marcador para reubicarlo · {activeMap.markers.length} lugares
                    </span>
                  </div>

                  <svg
                    ref={svgRef}
                    data-testid="schematic-map-canvas"
                    viewBox="0 0 1000 560"
                    onClick={handleSvgClick}
                    onPointerMove={handleSvgPointerMove}
                    onPointerUp={() => setDraggingMarkerId(null)}
                    onPointerLeave={() => setDraggingMarkerId(null)}
                    className={`w-full h-auto block select-none ${
                      tool === 'add_marker' ? 'cursor-crosshair' : 'cursor-default'
                    }`}
                  >
                    {/* Subtle drafting grid (non-invented neutral schematic canvas) */}
                    <defs>
                      <pattern id="atlas-grid" width="50" height="50" patternUnits="userSpaceOnUse">
                        <path
                          d="M 50 0 L 0 0 0 50"
                          fill="none"
                          stroke="#ECECE5"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>
                    <rect width="1000" height="560" fill="url(#atlas-grid)" />

                    {/* Cardinal compass cue */}
                    <g transform="translate(948, 52)" opacity="0.7">
                      <line x1="0" y1="-16" x2="0" y2="16" stroke="#5A606B" strokeWidth="1.2" />
                      <line x1="-12" y1="0" x2="12" y2="0" stroke="#5A606B" strokeWidth="1.2" />
                      <text
                        x="0"
                        y="-21"
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="600"
                        fill="#5A606B"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        N
                      </text>
                    </g>

                    {/* Routes */}
                    {activeMap.routes.map((rt) => {
                      if (!visibleLayerIds.has(rt.layerId)) return null;
                      const from = activeMap.markers.find((m) => m.id === rt.fromMarkerId);
                      const to = activeMap.markers.find((m) => m.id === rt.toMarkerId);
                      if (!from || !to) return null;
                      const layer = activeMap.layers.find((l) => l.id === rt.layerId);
                      const midX = (from.x + to.x) / 2;
                      const midY = (from.y + to.y) / 2 - 14;
                      const shortLabel = rt.label.length > 26 ? `${rt.label.slice(0, 25)}…` : rt.label;
                      return (
                        <g key={rt.id}>
                          <line
                            x1={from.x}
                            y1={from.y}
                            x2={to.x}
                            y2={to.y}
                            stroke={layer?.color || '#8C6239'}
                            strokeWidth="2.5"
                            strokeDasharray="7 5"
                          />
                          <text
                            x={midX}
                            y={midY}
                            textAnchor="middle"
                            fontSize="13"
                            fontWeight="500"
                            fill="#5A4634"
                            stroke="#FCFCFA"
                            strokeWidth="4"
                            paintOrder="stroke"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {shortLabel}
                          </text>
                        </g>
                      );
                    })}

                    {/* Markers */}
                    {activeMap.markers.map((mk) => {
                      if (!visibleLayerIds.has(mk.layerId)) return null;
                      const layer = activeMap.layers.find((l) => l.id === mk.layerId);
                      const isSelected = mk.id === selectedMarker?.id;
                      const color = layer?.color || '#2548B5';
                      return (
                        <g
                          key={mk.id}
                          transform={`translate(${mk.x}, ${mk.y})`}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setSelectedMarkerId(mk.id);
                            setDraggingMarkerId(mk.id);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMarkerId(mk.id);
                          }}
                          className="cursor-grab active:cursor-grabbing"
                        >
                          {isSelected && (
                            <circle r="18" fill="none" stroke="#2548B5" strokeWidth="2" strokeDasharray="4 3" />
                          )}
                          <circle r="10.5" fill="#FFFFFF" stroke={color} strokeWidth="3" />
                          <circle r="4" fill={color} />
                          <text
                            x="0"
                            y="30"
                            textAnchor="middle"
                            fontSize="15"
                            fontWeight={isSelected ? '700' : '600'}
                            fill="#181A1F"
                            stroke="#FCFCFA"
                            strokeWidth="5"
                            paintOrder="stroke"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {mk.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Layers Bar */}
                <div className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#181A1F]">Capas del mapa</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label="Nueva capa del mapa"
                        value={newLayerName}
                        onChange={(e) => setNewLayerName(e.target.value)}
                        placeholder="Nueva capa (ej. Recursos)…"
                        className="h-8 rounded border border-[#E2E2DC] px-2 text-xs focus:border-[#2548B5] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newLayerName.trim()) return;
                          updateActiveMap((m) => ({
                            ...m,
                            layers: [
                              ...m.layers,
                              {
                                id: createId('lay'),
                                name: newLayerName.trim(),
                                color: '#2E6F7E',
                                visible: true,
                              },
                            ],
                          }));
                          setNewLayerName('');
                        }}
                        className="h-8 rounded border border-[#E2E2DC] px-2.5 text-xs font-medium hover:bg-[#F6F6F3]"
                      >
                        Añadir capa
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeMap.layers.map((lay) => (
                      <button
                        key={lay.id}
                        type="button"
                        onClick={() =>
                          updateActiveMap((m) => ({
                            ...m,
                            layers: m.layers.map((l) =>
                              l.id === lay.id ? { ...l, visible: !l.visible } : l
                            ),
                          }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          lay.visible
                            ? 'border-[#D4D4CC] bg-[#FAF9F7] text-[#181A1F]'
                            : 'border-[#EFEFE9] bg-white text-[#9CA3AF] line-through'
                        }`}
                      >
                        {lay.visible ? (
                          <Eye className="h-3.5 w-3.5" style={{ color: lay.color }} aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {lay.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inspector & Add Route side-by-side below the schematic canvas */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 items-start">
                {/* Marker Inspector */}
                <div className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F1F1EC] pb-2">
                    <h3 className="text-sm font-semibold text-[#181A1F]">Marcador seleccionado</h3>
                    {selectedMarker && (
                      <button
                        type="button"
                        aria-label={`Eliminar marcador ${selectedMarker.label}`}
                        onClick={() => {
                          updateActiveMap((m) => ({
                            ...m,
                            markers: m.markers.filter((x) => x.id !== selectedMarker.id),
                            routes: m.routes.filter(
                              (r) =>
                                r.fromMarkerId !== selectedMarker.id &&
                                r.toMarkerId !== selectedMarker.id
                            ),
                          }));
                          setSelectedMarkerId('');
                        }}
                        className="text-[#6B7280] hover:text-[#B4232C]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {!selectedMarker ? (
                    <p className="text-xs text-[#5A606B]">
                      Haz clic en un marcador del mapa o añade uno nuevo para editar sus datos.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label htmlFor="mk-label" className="block text-xs font-medium text-[#5A606B] mb-1">
                          Nombre o etiqueta
                        </label>
                        <input
                          id="mk-label"
                          type="text"
                          value={selectedMarker.label}
                          onChange={(e) =>
                            updateActiveMap((m) => ({
                              ...m,
                              markers: m.markers.map((x) =>
                                x.id === selectedMarker.id ? { ...x, label: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-sm font-medium focus:border-[#2548B5] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="mk-layer" className="block text-xs font-medium text-[#5A606B] mb-1">
                            Capa
                          </label>
                          <select
                            id="mk-layer"
                            value={selectedMarker.layerId}
                            onChange={(e) =>
                              updateActiveMap((m) => ({
                                ...m,
                                markers: m.markers.map((x) =>
                                  x.id === selectedMarker.id ? { ...x, layerId: e.target.value } : x
                                ),
                              }))
                            }
                            className="h-9 w-full rounded border border-[#E2E2DC] bg-white px-2 text-xs"
                          >
                            {activeMap.layers.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="mk-status" className="block text-xs font-medium text-[#5A606B] mb-1">
                            Estado
                          </label>
                          <CanonStatusSelect
                            id="mk-status"
                            value={selectedMarker.status}
                            onChange={(status) =>
                              updateActiveMap((m) => ({
                                ...m,
                                markers: m.markers.map((x) =>
                                  x.id === selectedMarker.id ? { ...x, status } : x
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="mk-entry" className="block text-xs font-medium text-[#5A606B] mb-1">
                          Enlace a ficha del Archivo del mundo
                        </label>
                        <div className="flex items-center gap-2">
                          <select
                            id="mk-entry"
                            value={selectedMarker.linkedEntryId || ''}
                            onChange={(e) =>
                              updateActiveMap((m) => ({
                                ...m,
                                markers: m.markers.map((x) =>
                                  x.id === selectedMarker.id
                                    ? { ...x, linkedEntryId: e.target.value || undefined }
                                    : x
                                ),
                              }))
                            }
                            className="h-8 flex-1 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                          >
                            <option value="">Sin ficha enlazada</option>
                            {project.entries.map((ent) => (
                              <option key={ent.id} value={ent.id}>
                                {ent.name}
                              </option>
                            ))}
                          </select>
                          {selectedMarker.linkedEntryId && (
                            <button
                              type="button"
                              onClick={() => onNavigate('archivo', selectedMarker.linkedEntryId)}
                              className="inline-flex items-center gap-0.5 text-xs font-medium text-[#2548B5] hover:underline"
                            >
                              Abrir
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {project.maps.length > 1 && (
                        <div>
                          <label htmlFor="mk-submap" className="block text-xs font-medium text-[#5A606B] mb-1">
                            Vincular a otro mapa (otra escala)
                          </label>
                          <div className="flex items-center gap-2">
                            <select
                              id="mk-submap"
                              value={selectedMarker.linkedMapId || ''}
                              onChange={(e) =>
                                updateActiveMap((m) => ({
                                  ...m,
                                  markers: m.markers.map((x) =>
                                    x.id === selectedMarker.id
                                      ? { ...x, linkedMapId: e.target.value || undefined }
                                      : x
                                  ),
                                }))
                              }
                              className="h-8 flex-1 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                            >
                              <option value="">Ninguno</option>
                              {project.maps
                                .filter((mp) => mp.id !== activeMap.id)
                                .map((mp) => (
                                  <option key={mp.id} value={mp.id}>
                                    {mp.name} ({SCALE_LABELS[mp.scale]})
                                  </option>
                                ))}
                            </select>
                            {selectedMarker.linkedMapId && (
                              <button
                                type="button"
                                onClick={() => onSelectId(selectedMarker.linkedMapId!)}
                                className="text-xs font-medium text-[#2548B5] hover:underline"
                              >
                                Ir
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <div>
                        <label htmlFor="mk-notes" className="block text-xs font-medium text-[#5A606B] mb-1">
                          Notas del lugar
                        </label>
                        <textarea
                          id="mk-notes"
                          rows={2}
                          value={selectedMarker.notes}
                          onChange={(e) =>
                            updateActiveMap((m) => ({
                              ...m,
                              markers: m.markers.map((x) =>
                                x.id === selectedMarker.id ? { ...x, notes: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-full rounded border border-[#E2E2DC] p-2 text-xs focus:border-[#2548B5] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Add Route Form */}
                <form
                  onSubmit={handleCreateRoute}
                  className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-3"
                >
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#181A1F]">
                    <GitBranch className="h-4 w-4 text-[#5A606B]" aria-hidden="true" />
                    <span>Registrar ruta o conexión</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Origen de la ruta"
                      value={routeFrom}
                      onChange={(e) => setRouteFrom(e.target.value)}
                      className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                    >
                      <option value="">Desde…</option>
                      {activeMap.markers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Destino de la ruta"
                      value={routeTo}
                      onChange={(e) => setRouteTo(e.target.value)}
                      className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                    >
                      <option value="">Hasta…</option>
                      {activeMap.markers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    aria-label="Nombre de la ruta"
                    value={routeLabel}
                    onChange={(e) => setRouteLabel(e.target.value)}
                    placeholder="Nombre del camino o conexión"
                    className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      aria-label="Distancia texto"
                      value={routeDistLabel}
                      onChange={(e) => setRouteDistLabel(e.target.value)}
                      placeholder="Distancia (ej. 12 km)"
                      className="rounded border border-[#E2E2DC] px-2 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      aria-label="Tiempo de viaje texto"
                      value={routeTimeLabel}
                      onChange={(e) => setRouteTimeLabel(e.target.value)}
                      placeholder="Tiempo (ej. 3 h a pie)"
                      className="rounded border border-[#E2E2DC] px-2 py-1.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      aria-label="Distancia numérica en kilómetros (opcional)"
                      value={routeDistKm}
                      onChange={(e) => setRouteDistKm(e.target.value)}
                      placeholder="km numéricos (opc.)"
                      className="rounded border border-[#E2E2DC] px-2 py-1.5 text-xs font-mono"
                    />
                    <input
                      type="number"
                      min="0"
                      step="any"
                      aria-label="Tiempo numérico en horas (opcional)"
                      value={routeTimeHours}
                      onChange={(e) => setRouteTimeHours(e.target.value)}
                      placeholder="horas numéricas (opc.)"
                      className="rounded border border-[#E2E2DC] px-2 py-1.5 text-xs font-mono"
                    />
                  </div>
                  {routeError && (
                    <p role="alert" className="text-xs text-[#B4232C]">
                      {routeError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-md bg-[#2548B5] px-3 py-2 text-xs font-medium text-white hover:bg-[#1D3A94]"
                  >
                    Añadir ruta
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Textual Connections View */
            <div className="rounded-xl border border-[#E2E2DC] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E2DC] bg-[#FAF9F7] text-xs font-medium text-[#5A606B]">
                    <th className="px-4 py-3">Conexión</th>
                    <th className="px-3 py-3">Origen</th>
                    <th className="px-3 py-3">Destino</th>
                    <th className="px-3 py-3">Distancia</th>
                    <th className="px-3 py-3">Tiempo de viaje</th>
                    <th className="px-3 py-3">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F1EC] text-sm">
                  {activeMap.routes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#5A606B]">
                        No hay rutas registradas en este mapa. Crea una desde el editor esquemático.
                      </td>
                    </tr>
                  ) : (
                    activeMap.routes.map((rt) => {
                      const from = activeMap.markers.find((m) => m.id === rt.fromMarkerId);
                      const to = activeMap.markers.find((m) => m.id === rt.toMarkerId);
                      return (
                        <tr key={rt.id} className="hover:bg-[#FAF9F7]">
                          <td className="px-4 py-3 font-medium text-[#181A1F]">{rt.label}</td>
                          <td className="px-3 py-3 text-xs text-[#5A606B]">
                            {from?.label || '—'}
                          </td>
                          <td className="px-3 py-3 text-xs text-[#5A606B]">{to?.label || '—'}</td>
                          <td className="px-3 py-3 text-xs font-mono tabular-nums text-[#181A1F]">
                            {rt.distanceLabel || 'Por definir'}
                          </td>
                          <td className="px-3 py-3 text-xs font-mono tabular-nums text-[#181A1F]">
                            {rt.travelTimeLabel || 'Por definir'}
                          </td>
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveMap((m) => ({
                                  ...m,
                                  routes: m.routes.filter((x) => x.id !== rt.id),
                                }))
                              }
                              className="text-xs text-[#6B7280] hover:text-[#B4232C]"
                            >
                              Quitar
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};
