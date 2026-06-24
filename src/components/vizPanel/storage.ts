// Shared storage paths for the in-lab visualisation panel.
//
// The user's cloud storage is mounted in the JupyterLab pod at this prefix
// (cf. DESIGN §5). The FDO writer block (Argo pod) writes each run under
// `.naavre-runs/{run_id}/`, which appears here through the Contents API.

export const STORAGE_BASE = 'Cloud Storage/naa-vre-user-data';
export const RUNS_PREFIX = '.naavre-runs';

/** Directory that holds one sub-directory per past run. */
export function runsDirPath(): string {
  return `${STORAGE_BASE}/${RUNS_PREFIX}`;
}

/** RO-Crate descriptor for a given run. */
export function cratePath(runId: string): string {
  return `${STORAGE_BASE}/${RUNS_PREFIX}/${runId}/ro-crate-metadata.json`;
}

/** A declared output file inside a run's crate. */
export function outputPath(runId: string, outputId: string): string {
  return `${STORAGE_BASE}/${RUNS_PREFIX}/${runId}/${outputId}`;
}
