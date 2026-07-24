import React, { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { columnIndex, ITable, parseCsv, toNumber } from './csv';

// A line/scatter plot drawn directly in SVG — no charting dependency.
// Interactivity: hover a point to read its (x, y); click a legend entry to
// toggle the series.

const PALETTE = [
  '#1565c0',
  '#2e7d32',
  '#c62828',
  '#6a1b9a',
  '#ef6c00',
  '#00838f'
];

const W = 640;
const H = 320;
const M = { top: 16, right: 16, bottom: 36, left: 48 };

interface ISeries {
  name: string;
  points: { x: number; y: number }[];
}

interface IPlotModel {
  xLabel: string;
  series: ISeries[];
}

// Turns the parsed CSV table into one or more (x, y) point series, honoring
// the optional vizConfig from the RO-Crate (`x`: column name, `y`: column
// name or list of names). Falls back to "first column is x, every other
// numeric column is its own y series" when no config is given.
function buildModel(
  table: ITable,
  config?: Record<string, unknown>
): IPlotModel | { error: string } {
  if (table.columns.length < 2) {
    return { error: 'Need at least two columns to plot.' };
  }

  const xName = typeof config?.x === 'string' ? config.x : table.columns[0];
  const xIdx = columnIndex(table.columns, xName);
  if (xIdx === -1) {
    return { error: `x column "${xName}" not found.` };
  }

  // y columns: from config.y (string or string[]), else every other numeric column.
  let yNames: string[];
  if (typeof config?.y === 'string') {
    yNames = [config.y];
  } else if (Array.isArray(config?.y)) {
    yNames = (config!.y as unknown[]).map(String);
  } else {
    yNames = table.columns.filter((_, i) => i !== xIdx);
  }

  // If the x column isn't numeric (e.g. category labels), plot points evenly
  // spaced by row order instead of failing outright.
  const xIsNumeric = table.rows.every(r => toNumber(r[xIdx] ?? '') !== null);

  const series: ISeries[] = [];
  for (const yName of yNames) {
    const yIdx = columnIndex(table.columns, yName);
    if (yIdx === -1) {
      continue;
    }
    const points: { x: number; y: number }[] = [];
    table.rows.forEach((r, rowI) => {
      const y = toNumber(r[yIdx] ?? '');
      if (y === null) {
        return;
      }
      const x = xIsNumeric ? toNumber(r[xIdx] ?? '') : rowI;
      if (x === null) {
        return;
      }
      points.push({ x, y });
    });
    if (points.length > 0) {
      series.push({ name: yName, points });
    }
  }

  if (series.length === 0) {
    return { error: 'No numeric data to plot.' };
  }
  return { xLabel: xName, series };
}

// Picks "nice" round-number axis tick values (1/2/5 * power of 10 steps)
// spanning [min, max], the classic D3-style tick algorithm.
function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    return [min];
  }
  const span = max - min;
  const step = Math.pow(10, Math.floor(Math.log10(span / count)));
  const err = span / count / step;
  const mult = err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
  const niceStep = mult * step;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / niceStep) * niceStep; t <= max; t += niceStep) {
    ticks.push(Number(t.toFixed(10)));
  }
  return ticks;
}

export function XyPlotRenderer({
  text,
  config
}: {
  text: string;
  config?: Record<string, unknown>;
}) {
  const model = useMemo(
    () => buildModel(parseCsv(text), config),
    [text, config]
  );
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<{
    sx: number;
    sy: number;
    x: number;
    y: number;
    name: string;
  } | null>(null);

  if ('error' in model) {
    return <Alert severity="warning">{model.error}</Alert>;
  }

  // Domain is recomputed from only the *visible* (non-toggled-off) series,
  // so hiding a series rescales the axes to fit what's left.
  const visible = model.series.filter(s => !hidden.has(s.name));
  const allPts = visible.flatMap(s => s.points);
  const xs = allPts.map(p => p.x);
  const ys = allPts.map(p => p.y);
  const xMin = xs.length ? Math.min(...xs) : 0;
  const xMax = xs.length ? Math.max(...xs) : 1;
  const yMin = Math.min(0, ...(ys.length ? ys : [0])); // always include 0 on the y axis
  const yMax = ys.length ? Math.max(...ys) : 1;

  // sx/sy: scale a data value to an SVG pixel coordinate within the plot
  // area (W×H minus margins M). y is flipped since SVG's origin is top-left.
  const sx = (x: number) =>
    xMax === xMin
      ? M.left + (W - M.left - M.right) / 2
      : M.left + ((x - xMin) / (xMax - xMin)) * (W - M.left - M.right);
  const sy = (y: number) =>
    yMax === yMin
      ? H - M.bottom
      : H - M.bottom - ((y - yMin) / (yMax - yMin)) * (H - M.top - M.bottom);

  const toggle = (name: string) => {
    setHidden(prev => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else if (prev.size < model.series.length - 1) {
        // keep at least one series visible
        next.add(name);
      }
      return next;
    });
  };

  return (
    <Box>
      <Box sx={{ position: 'relative', width: '100%' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="xy plot"
        >
          {/* y grid + ticks */}
          {niceTicks(yMin, yMax).map(t => (
            <g key={`y${t}`}>
              <line
                x1={M.left}
                x2={W - M.right}
                y1={sy(t)}
                y2={sy(t)}
                stroke="#e0e0e0"
              />
              <text
                x={M.left - 6}
                y={sy(t) + 4}
                textAnchor="end"
                fontSize={11}
                fill="#666"
              >
                {t}
              </text>
            </g>
          ))}
          {/* x ticks */}
          {niceTicks(xMin, xMax).map(t => (
            <text
              key={`x${t}`}
              x={sx(t)}
              y={H - M.bottom + 16}
              textAnchor="middle"
              fontSize={11}
              fill="#666"
            >
              {t}
            </text>
          ))}
          {/* axes */}
          <line
            x1={M.left}
            x2={W - M.right}
            y1={H - M.bottom}
            y2={H - M.bottom}
            stroke="#999"
          />
          <line
            x1={M.left}
            x2={M.left}
            y1={M.top}
            y2={H - M.bottom}
            stroke="#999"
          />
          <text
            x={(M.left + W - M.right) / 2}
            y={H - 4}
            textAnchor="middle"
            fontSize={12}
            fill="#444"
          >
            {model.xLabel}
          </text>

          {/* series */}
          {visible.map((s, i) => {
            const color = PALETTE[model.series.indexOf(s) % PALETTE.length];
            const d = s.points
              .map((p, j) => `${j === 0 ? 'M' : 'L'}${sx(p.x)},${sy(p.y)}`)
              .join(' ');
            return (
              <g key={s.name}>
                <path d={d} fill="none" stroke={color} strokeWidth={2} />
                {s.points.map((p, j) => (
                  <circle
                    key={j}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r={3}
                    fill={color}
                    onMouseEnter={() =>
                      setHover({
                        sx: sx(p.x),
                        sy: sy(p.y),
                        x: p.x,
                        y: p.y,
                        name: s.name
                      })
                    }
                    onMouseLeave={() => setHover(null)}
                    style={{ cursor: 'pointer' }}
                  />
                ))}
              </g>
            );
          })}

          {/* hover tooltip */}
          {hover && (
            <g pointerEvents="none">
              <rect
                x={Math.min(hover.sx + 8, W - 120)}
                y={Math.max(hover.sy - 32, 0)}
                width={112}
                height={28}
                rx={3}
                fill="rgba(0,0,0,0.78)"
              />
              <text
                x={Math.min(hover.sx + 14, W - 114)}
                y={Math.max(hover.sy - 14, 18)}
                fontSize={11}
                fill="#fff"
              >
                {hover.name}: ({hover.x}, {hover.y})
              </text>
            </g>
          )}
        </svg>
      </Box>

      {model.series.length > 1 && (
        <Stack direction="row" spacing={2} sx={{ mt: 1, flexWrap: 'wrap' }}>
          {model.series.map((s, i) => {
            const color = PALETTE[i % PALETTE.length];
            const off = hidden.has(s.name);
            return (
              <Stack
                key={s.name}
                direction="row"
                spacing={0.5}
                alignItems="center"
                onClick={() => toggle(s.name)}
                sx={{ cursor: 'pointer', opacity: off ? 0.4 : 1 }}
              >
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '2px',
                    background: color
                  }}
                />
                <Typography variant="caption">{s.name}</Typography>
              </Stack>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
