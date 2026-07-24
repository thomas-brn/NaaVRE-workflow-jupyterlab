import { CommandRegistry } from '@lumino/commands';
import { IFileBrowserFactory } from '@jupyterlab/filebrowser';

import { WorkflowWidget } from './widget';
import { launcherIcon } from './icons';

export namespace CommandIDs {
  export const createNew = 'create-vre-composer';
  // Opens (or focuses) a VizPanelWidget for one run. Registered in index.ts
  // since it needs the shell/tracker; invoked from the composer's Run button
  // and from browsePastRuns below.
  export const openVizPanel = 'naavre:open-viz-panel';
  // Opens (or focuses) the PastRunsWidget browser. Registered in index.ts.
  export const browsePastRuns = 'naavre:browse-past-runs';
}

async function createNew(commands: CommandRegistry, cwd: any, FACTORY: string) {
  const model = await commands.execute('docmanager:new-untitled', {
    path: cwd,
    type: 'file',
    ext: 'naavrewf'
  });
  if (model !== undefined) {
    const widget = (await commands.execute('docmanager:open', {
      path: model.path,
      factory: FACTORY
    })) as unknown as WorkflowWidget;
    widget.isUntitled = true;
    return widget;
  }
}

export namespace Commands {
  export function addCommands(
    commands: CommandRegistry,
    browserFactory: IFileBrowserFactory,
    FACTORY: string
  ) {
    commands.addCommand(CommandIDs.createNew, {
      label: 'Experiment Manager',
      caption: 'Launch Workflow Composition',
      icon: args => (args['isPalette'] ? undefined : launcherIcon),
      execute: args => {
        return createNew(
          commands,
          args.cwd || browserFactory.tracker.currentWidget?.model.path,
          FACTORY
        );
      }
    });
  }
}
