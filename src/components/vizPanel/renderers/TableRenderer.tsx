import React, { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { ITable, parseCsv, toNumber } from './csv';

// Tabular renderer: sortable columns + a free-text filter across all cells.
// Accepts CSV (text/csv) or JSON (an array of objects).

function jsonToTable(json: unknown): ITable | null {
  if (!Array.isArray(json) || json.length === 0) {
    return null;
  }
  const columns: string[] = [];
  for (const row of json) {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      for (const k of Object.keys(row)) {
        if (!columns.includes(k)) {
          columns.push(k);
        }
      }
    }
  }
  if (columns.length === 0) {
    return null;
  }
  const rows = json.map(row => {
    const r = (row ?? {}) as Record<string, unknown>;
    return columns.map(c =>
      r[c] === undefined || r[c] === null ? '' : String(r[c])
    );
  });
  return { columns, rows };
}

function buildTable(text: string, encodingFormat?: string): ITable | null {
  const isJson =
    encodingFormat?.includes('json') || text.trimStart().startsWith('[');
  if (isJson) {
    try {
      const t = jsonToTable(JSON.parse(text));
      if (t) {
        return t;
      }
    } catch {
      /* fall through to CSV */
    }
  }
  const csv = parseCsv(text);
  return csv.columns.length > 0 ? csv : null;
}

type Order = 'asc' | 'desc';

export function TableRenderer({
  text,
  encodingFormat
}: {
  text: string;
  encodingFormat?: string;
}) {
  const table = useMemo(
    () => buildTable(text, encodingFormat),
    [text, encodingFormat]
  );
  const [filter, setFilter] = useState('');
  const [orderBy, setOrderBy] = useState<number | null>(null);
  const [order, setOrder] = useState<Order>('asc');

  const filtered = useMemo(() => {
    if (!table) {
      return [];
    }
    const q = filter.trim().toLowerCase();
    let rows = q
      ? table.rows.filter(r => r.some(c => c.toLowerCase().includes(q)))
      : table.rows.slice();
    if (orderBy !== null) {
      rows = rows.slice().sort((a, b) => {
        const av = a[orderBy] ?? '';
        const bv = b[orderBy] ?? '';
        const an = toNumber(av);
        const bn = toNumber(bv);
        let cmp: number;
        if (an !== null && bn !== null) {
          cmp = an - bn;
        } else {
          cmp = av.localeCompare(bv);
        }
        return order === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  }, [table, filter, orderBy, order]);

  if (!table) {
    return <Alert severity="warning">Could not read tabular data.</Alert>;
  }

  const sortBy = (col: number) => {
    if (orderBy === col) {
      setOrder(o => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrderBy(col);
      setOrder('asc');
    }
  };

  return (
    <Box>
      <TextField
        size="small"
        placeholder="Filter rows…"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        sx={{ mb: 1, width: 220 }}
      />
      <TableContainer sx={{ maxHeight: 360 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {table.columns.map((col, i) => (
                <TableCell
                  key={i}
                  sortDirection={orderBy === i ? order : false}
                >
                  <TableSortLabel
                    active={orderBy === i}
                    direction={orderBy === i ? order : 'asc'}
                    onClick={() => sortBy(i)}
                  >
                    {col}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((row, ri) => (
              <TableRow key={ri} hover>
                {table.columns.map((_, ci) => (
                  <TableCell key={ci}>{row[ci] ?? ''}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mt: 0.5, display: 'block' }}
      >
        {filtered.length} of {table.rows.length} row
        {table.rows.length === 1 ? '' : 's'}
      </Typography>
    </Box>
  );
}
