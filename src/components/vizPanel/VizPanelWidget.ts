import React from 'react';
import { ReactWidget } from '@jupyterlab/apputils';
import { Contents } from '@jupyterlab/services';

import { ISettings } from '../../settings';
import { IVizPanelProps, VizPanel } from './VizPanel';

/**
 * Thin JupyterLab main-area widget wrapping the VizPanel React component.
 * JupyterLab's shell works with Lumino widgets, not React elements directly,
 * so this bridges the two (ReactWidget re-renders on each `render()` call).
 * One instance is created per run, identified by a per-run widget id so the
 * same run can't be opened twice as separate tabs.
 */
export class VizPanelWidget extends ReactWidget {
  private readonly props: IVizPanelProps;

  constructor(
    runId: string,
    runUrl: string,
    settings: ISettings,
    contentsManager: Contents.IManager
  ) {
    super();
    this.props = { runId, runUrl, settings, contentsManager };
    this.id = `naavre-viz-panel-${runId}`;
    this.title.label = `Viz: ${runId.slice(0, 8)}…`;
    this.title.closable = true;
    this.addClass('naavre-viz-panel');
  }

  render(): React.ReactElement {
    return React.createElement(VizPanel, this.props);
  }
}
