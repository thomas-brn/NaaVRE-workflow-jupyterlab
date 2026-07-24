import * as React from 'react';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { IChart, INode } from '@mrblenny/react-flow-chart';

import { FDO_VIZ_KINDS, IFdoConfig } from '../../utils/specialCells';

const DEFAULT_CONFIG: IFdoConfig = {
  vizKind: 'xy-plot',
  outputName: 'output',
  dataFormat: 'text/csv'
};

/**
 * Side-panel form shown when an "FDO Writer" special cell (see
 * utils/specialCells.ts) is selected in the workflow composer. Lets the user
 * pick how the cell's output should be visualized (vizKind), what file name
 * it's written under and its MIME type. The chosen values end up baked into
 * the Argo template as `naavre:vizKind`/`naavre:vizConfig` on the RO-Crate
 * entry (see NaaVRE-workflow-service app/templates/fdo_writer_logic.j2),
 * which is what OutputRenderer later reads to pick a renderer.
 */
export function FdoNodeEditor({
  node,
  chart,
  setChart
}: {
  node: INode;
  chart: IChart;
  setChart: (chart: IChart) => void;
}) {
  // Config is stored on the react-flow-chart node itself so it round-trips
  // with the rest of the workflow graph (export/import, save/load).
  const config: IFdoConfig = node.properties.fdoConfig ?? DEFAULT_CONFIG;

  // Merges a partial config change into the node and pushes a new chart
  // object up, following react-flow-chart's immutable-state convention.
  function update(patch: Partial<IFdoConfig>) {
    setChart({
      ...chart,
      nodes: {
        ...chart.nodes,
        [node.id]: {
          ...node,
          properties: {
            ...node.properties,
            fdoConfig: { ...config, ...patch }
          }
        }
      }
    });
  }

  return (
    <div
      style={{
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}
    >
      <FormControl fullWidth size="small">
        <InputLabel>Viz kind</InputLabel>
        <Select
          label="Viz kind"
          value={config.vizKind}
          onChange={e => update({ vizKind: e.target.value })}
        >
          {FDO_VIZ_KINDS.map(k => (
            <MenuItem key={k} value={k}>
              {k}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <TextField
        size="small"
        label="Output file name"
        value={config.outputName}
        onChange={e => update({ outputName: e.target.value })}
        helperText="File name written to cloud storage (e.g. results.csv)"
      />
      <TextField
        size="small"
        label="Data format (MIME type)"
        value={config.dataFormat}
        onChange={e => update({ dataFormat: e.target.value })}
        helperText="e.g. text/csv, application/geo+json, image/png, text/html"
      />
    </div>
  );
}
