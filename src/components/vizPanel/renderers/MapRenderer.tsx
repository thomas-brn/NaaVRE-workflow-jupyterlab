import React, { useMemo, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { boundsOf, eachPosition, IGeoFeature, toFeatures } from './geo';

// GeoJSON map drawn in SVG with an equirectangular projection (no tile
// basemap, no dependency). Interactivity: scroll to zoom, drag to pan, click a
// feature to inspect its properties.

const W = 640;
const H = 360;
const PAD = 12;
const PALETTE = [
  '#1565c0',
  '#2e7d32',
  '#c62828',
  '#6a1b9a',
  '#ef6c00',
  '#00838f'
];

export function MapRenderer({ text }: { text: string }) {
  const features = useMemo<IGeoFeature[]>(() => {
    try {
      return toFeatures(JSON.parse(text));
    } catch {
      return [];
    }
  }, [text]);

  const bounds = useMemo(() => boundsOf(features), [features]);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState<number | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(
    null
  );

  if (features.length === 0 || !bounds) {
    return <Alert severity="warning">No geographic features to display.</Alert>;
  }

  // equirectangular projection fitted to the viewBox, preserving aspect ratio
  const spanX = bounds.maxX - bounds.minX || 1;
  const spanY = bounds.maxY - bounds.minY || 1;
  const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const offX = (W - spanX * scale) / 2;
  const offY = (H - spanY * scale) / 2;
  const project = (lng: number, lat: number): [number, number] => [
    offX + (lng - bounds.minX) * scale,
    // flip Y: latitude grows upward
    H - (offY + (lat - bounds.minY) * scale)
  ];

  const pathFor = (f: IGeoFeature): string => {
    const { type, coordinates } = f.geometry;
    const ring = (r: number[][]) =>
      r
        .map((c, i) => {
          const [x, y] = project(c[0], c[1]);
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ') + 'Z';
    switch (type) {
      case 'Polygon':
        return (coordinates as number[][][]).map(ring).join(' ');
      case 'MultiPolygon':
        return (coordinates as number[][][][])
          .flatMap(poly => poly.map(ring))
          .join(' ');
      case 'LineString':
        return (coordinates as number[][])
          .map((c, i) => {
            const [x, y] = project(c[0], c[1]);
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' ');
      default:
        return '';
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(z => Math.min(20, Math.max(1, z * (e.deltaY < 0 ? 1.2 : 1 / 1.2))));
  };
  const onDown = (e: React.MouseEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onMove = (e: React.MouseEvent) => {
    if (!drag.current) {
      return;
    }
    setPan({
      x: drag.current.px + (e.clientX - drag.current.x),
      y: drag.current.py + (e.clientY - drag.current.y)
    });
  };
  const onUp = () => {
    drag.current = null;
  };

  const selectedProps =
    selected !== null ? (features[selected]?.properties ?? {}) : null;

  return (
    <Box>
      <Box
        sx={{
          position: 'relative',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          overflow: 'hidden',
          background: '#f3f6f9'
        }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            cursor: drag.current ? 'grabbing' : 'grab'
          }}
          role="img"
          aria-label="map"
          onWheel={onWheel}
          onMouseDown={onDown}
          onMouseMove={onMove}
          onMouseUp={onUp}
          onMouseLeave={onUp}
        >
          <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
            {features.map((f, i) => {
              const color = PALETTE[i % PALETTE.length];
              const isPoint =
                f.geometry.type === 'Point' || f.geometry.type === 'MultiPoint';
              const isSel = selected === i;
              if (isPoint) {
                const pts: [number, number][] = [];
                eachPosition(f.geometry.coordinates, (lng, lat) =>
                  pts.push(project(lng, lat))
                );
                return (
                  <g key={i}>
                    {pts.map(([x, y], j) => (
                      <circle
                        key={j}
                        cx={x}
                        cy={y}
                        r={isSel ? 6 / zoom : 4 / zoom}
                        fill={color}
                        stroke="#fff"
                        strokeWidth={1 / zoom}
                        onClick={() => setSelected(i)}
                        style={{ cursor: 'pointer' }}
                      />
                    ))}
                  </g>
                );
              }
              const d = pathFor(f);
              if (!d) {
                return null;
              }
              const isLine = f.geometry.type === 'LineString';
              return (
                <path
                  key={i}
                  d={d}
                  fill={isLine ? 'none' : color}
                  fillOpacity={isSel ? 0.65 : 0.4}
                  stroke={isSel ? '#000' : color}
                  strokeWidth={(isSel ? 2 : 1) / zoom}
                  onClick={() => setSelected(i)}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}
          </g>
        </svg>

        <Stack
          direction="row"
          spacing={0.5}
          sx={{ position: 'absolute', top: 6, right: 6 }}
        >
          <ZoomBtn
            label="+"
            onClick={() => setZoom(z => Math.min(20, z * 1.4))}
          />
          <ZoomBtn
            label="−"
            onClick={() => setZoom(z => Math.max(1, z / 1.4))}
          />
          <ZoomBtn
            label="⟳"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          />
        </Stack>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mt: 0.5, display: 'block' }}
      >
        {features.length} feature{features.length === 1 ? '' : 's'} · scroll to
        zoom, drag to pan, click to inspect
      </Typography>

      {selectedProps && (
        <Box
          sx={{
            mt: 1,
            p: 1,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            background: 'rgba(0,0,0,0.02)'
          }}
        >
          {Object.keys(selectedProps).length === 0 ? (
            <Typography variant="caption" color="text.secondary">
              (no properties)
            </Typography>
          ) : (
            Object.entries(selectedProps).map(([k, v]) => (
              <Typography key={k} variant="caption" sx={{ display: 'block' }}>
                <strong>{k}</strong>: {String(v)}
              </Typography>
            ))
          )}
        </Box>
      )}
    </Box>
  );
}

function ZoomBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        width: 24,
        height: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#fff',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        cursor: 'pointer',
        fontSize: 16,
        lineHeight: 1,
        userSelect: 'none'
      }}
    >
      {label}
    </Box>
  );
}
