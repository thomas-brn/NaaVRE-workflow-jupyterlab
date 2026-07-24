import * as React from 'react';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import {
  IChart,
  IConfig,
  IFlowChartCallbacks,
  ILink,
  INode
} from '@mrblenny/react-flow-chart';

import { CellInfo } from '../common/CellInfo';
import { CellInfoHeader } from '../common/CellInfoHeader';
import { FdoNodeEditor } from './FdoNodeEditor';

function LinkEditor({ link, onClose }: { link: ILink; onClose: () => void }) {
  return <CellInfoHeader onClose={onClose}>Link</CellInfoHeader>;
}

function NodeEditor({
  node,
  chart,
  setChart,
  onClose
}: {
  node: INode;
  chart: IChart;
  setChart: (chart: IChart) => void;
  onClose: () => void;
}) {
  return (
    <>
      <CellInfoHeader onClose={onClose}>
        {node.properties.cell.title}
      </CellInfoHeader>
      {/* fdo-writer nodes get a settings form (vizKind/output name/format)
          instead of the regular read-only catalogue cell info panel. */}
      {node.type === 'fdo-writer' ? (
        <FdoNodeEditor node={node} chart={chart} setChart={setChart} />
      ) : (
        <CellInfo cell={node.properties.cell} />
      )}
    </>
  );
}

export function ChartElementEditor({
  chart,
  setChart,
  callbacks,
  config
}: {
  chart: IChart;
  setChart: (chart: IChart) => void;
  callbacks: IFlowChartCallbacks;
  config: IConfig;
}) {
  // when no chart element is selected, chart.selected === {}
  if (!chart.selected.id) {
    return <></>;
  }

  function onClose() {
    setChart({
      ...chart,
      selected: {}
    });
  }

  return (
    <Paper
      elevation={6}
      sx={{
        position: 'absolute',
        top: 20,
        right: 20,
        width: 380,
        maxHeight: 'calc(100% - 40px)',
        overflowX: 'clip',
        overflowY: 'scroll'
      }}
    >
      {chart.selected.type === 'link' && (
        <LinkEditor
          link={chart.links[chart.selected.id as string]}
          onClose={onClose}
        />
      )}
      {chart.selected.type === 'node' && (
        // chart/setChart are threaded through so FdoNodeEditor (below) can
        // write its config back onto the selected node.
        <NodeEditor
          node={chart.nodes[chart.selected.id as string]}
          chart={chart}
          setChart={setChart}
          onClose={onClose}
        />
      )}
      <div style={{ margin: '15px' }}>
        <Button
          variant="contained"
          onClick={() => {
            return callbacks.onDeleteKey({ config: config });
          }}
        >
          Delete
        </Button>
      </div>
    </Paper>
  );
}
