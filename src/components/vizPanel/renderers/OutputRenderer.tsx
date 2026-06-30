import React, { useEffect, useState } from 'react';
import { Contents } from '@jupyterlab/services';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

import { IRoCrateOutput } from '../roCrateReader';
import { outputPath } from '../storage';
import { MapRenderer } from './MapRenderer';
import { TableRenderer } from './TableRenderer';
import { XyPlotRenderer } from './XyPlotRenderer';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; text: string };

// Fetches a declared output file via the Contents API and dispatches to the
// renderer matching its `naavre:vizKind`.
export function OutputRenderer({
  output,
  runId,
  contentsManager
}: {
  output: IRoCrateOutput;
  runId: string;
  contentsManager: Contents.IManager;
}) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const path = outputPath(runId, output.id);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    contentsManager
      .get(path, { content: true, format: 'text', type: 'file' })
      .then(file => {
        if (cancelled) {
          return;
        }
        const text =
          typeof file.content === 'string'
            ? file.content
            : JSON.stringify(file.content);
        setState({ status: 'ready', text });
      })
      .catch(e => {
        if (!cancelled) {
          setState({ status: 'error', message: String(e) });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  if (state.status === 'loading') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
        <CircularProgress size={20} />
      </Box>
    );
  }
  if (state.status === 'error') {
    return (
      <Alert severity="error">Could not load output: {state.message}</Alert>
    );
  }

  switch (output.vizKind) {
    case 'xy-plot':
      return <XyPlotRenderer text={state.text} config={output.vizConfig} />;
    case 'map':
      return <MapRenderer text={state.text} />;
    case 'table':
      return (
        <TableRenderer
          text={state.text}
          encodingFormat={output.encodingFormat}
        />
      );
    default:
      return (
        <Alert severity="info">
          No predefined renderer for &ldquo;{output.vizKind}&rdquo;.
        </Alert>
      );
  }
}
