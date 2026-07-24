import { ICell } from '../naavre-common/types/NaaVRECatalogue/WorkflowCells';

// Special cells are composer building blocks that aren't catalogue cells:
// they don't come from a container image the user built, but are injected
// directly into the Argo template by the workflow-service (see
// argo_engine.py / argo_workflowSpec.j2) based on this `type` field.
export interface ISpecialCell extends ICell {
  type: string;
}

// User-editable settings for one FDO Writer cell, edited via FdoNodeEditor
// and eventually baked into the RO-Crate entry for that cell's output.
export interface IFdoConfig {
  vizKind: string;
  outputName: string;
  dataFormat: string;
}

// Must stay in sync with the VizKind union in
// vizPanel/roCrateReader.ts — these are the kinds OutputRenderer knows how
// to dispatch to a predefined renderer.
export const FDO_VIZ_KINDS = [
  'xy-plot',
  'map',
  'table',
  'image',
  'html'
] as const;

// Catalogue-shaped stub entries so special cells can be dragged onto the
// composer canvas alongside regular catalogue cells; most ICell fields are
// irrelevant here and left undefined.
export const specialCells: Array<ISpecialCell> = [
  {
    url: 'splitter',
    title: 'Splitter',
    description:
      'Split the input list and distribute its items to multiple containers that run in parallel.',
    type: 'splitter',
    created: undefined,
    modified: undefined,
    owner: undefined,
    virtual_lab: undefined,
    shared_with_scopes: [],
    shared_with_users: [],
    version: 1,
    versions: [],
    container_image: '',
    base_container_image: {
      build: '',
      runtime: ''
    },
    dependencies: [],
    inputs: [{ name: 'splitter_source', type: 'list' }],
    outputs: [{ name: 'splitter_target', type: 'list' }],
    confs: [],
    params: [],
    secrets: [],
    kernel: undefined,
    source_url: undefined
  },
  // Added for in-lab visualisation: takes one cell output as input and, at
  // run time, writes it as a FAIR Digital Object (RO-Crate) to the user's
  // cloud storage with the vizKind/format chosen in FdoNodeEditor. The
  // `run_id` param is auto-filled by the composer at submission time so the
  // output lands under `.naavre-runs/{run_id}/` (see storage.ts).
  {
    url: 'fdo-writer',
    title: 'FDO Writer',
    description:
      'Write a workflow output as a FAIR Digital Object (RO-Crate) to your cloud storage. Add one per output you want to visualise.',
    type: 'fdo-writer',
    created: undefined,
    modified: undefined,
    owner: undefined,
    virtual_lab: undefined,
    shared_with_scopes: [],
    shared_with_users: [],
    version: 1,
    versions: [],
    container_image: '',
    base_container_image: {
      build: '',
      runtime: ''
    },
    dependencies: [],
    inputs: [{ name: 'fdo_input', type: 'str' }],
    outputs: [],
    confs: [],
    params: [{ name: 'run_id', type: 'str' }],
    secrets: [],
    kernel: undefined,
    source_url: undefined
  },
  {
    url: 'merger',
    title: 'Merger',
    description:
      'Merge the output of multiple containers back into a single list.',
    type: 'merger',
    created: undefined,
    modified: undefined,
    owner: undefined,
    virtual_lab: undefined,
    shared_with_scopes: [],
    shared_with_users: [],
    version: 1,
    versions: [],
    container_image: '',
    base_container_image: {
      build: '',
      runtime: ''
    },
    dependencies: [],
    inputs: [{ name: 'merger_source', type: 'list' }],
    outputs: [{ name: 'merger_target', type: 'list' }],
    confs: [],
    params: [],
    secrets: [],
    kernel: undefined,
    source_url: undefined
  }
];
