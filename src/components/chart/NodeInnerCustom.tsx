import * as React from 'react';
import CallMergeIcon from '@mui/icons-material/CallMerge';
import CallSplitIcon from '@mui/icons-material/CallSplit';
import DatasetIcon from '@mui/icons-material/Dataset';
import { SxProps } from '@mui/material/styles';
import { INodeInnerDefaultProps } from '@mrblenny/react-flow-chart';

// Icon shown on the composer canvas node for each special-cell type (see
// utils/specialCells.ts). fdo-writer uses a "dataset" icon to visually
// distinguish it from splitter/merger.
function SpecialCellIcon({ nodeType, sx }: { nodeType: string; sx: SxProps }) {
  switch (nodeType) {
    case 'splitter':
      return <CallSplitIcon sx={{ transform: 'rotate(90deg)', ...sx }} />;
    case 'merger':
      return <CallMergeIcon sx={{ transform: 'rotate(90deg)', ...sx }} />;
    case 'fdo-writer':
      return <DatasetIcon sx={sx} />;
    default:
      return <></>;
  }
}

export function NodeInnerCustom({ node }: INodeInnerDefaultProps) {
  return (
    <div
      style={{
        width: '190px',
        padding: '5px',
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <SpecialCellIcon nodeType={node.type} sx={{ fontSize: '50px' }} />
    </div>
  );
}
