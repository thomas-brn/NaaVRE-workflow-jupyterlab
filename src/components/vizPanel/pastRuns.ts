import { Contents } from '@jupyterlab/services';

import { runsDirPath } from './storage';

export interface IPastRun {
  runId: string;
  lastModified: string;
}

/**
 * List past runs by listing the `.naavre-runs/` directory in the user's
 * mounted cloud storage (cf. DESIGN §6.2). No provenance DB: the storage
 * listing *is* the history, and each run's crate is self-describing.
 *
 * Returns the runs sorted most-recent first. Resolves to an empty array if
 * the directory does not exist yet (no run has produced FDO outputs).
 */
export async function listPastRuns(
  contentsManager: Contents.IManager
): Promise<IPastRun[]> {
  let listing: Contents.IModel;
  try {
    listing = await contentsManager.get(runsDirPath(), { content: true });
  } catch {
    // Directory absent (no FDO outputs ever written) → no past runs.
    return [];
  }

  const content = listing.content;
  if (!Array.isArray(content)) {
    return [];
  }

  return content
    .filter((m: Contents.IModel) => m.type === 'directory') // one subdir per run, named by runId
    .map((m: Contents.IModel) => ({
      runId: m.name,
      lastModified: m.last_modified
    }))
    .sort((a, b) => b.lastModified.localeCompare(a.lastModified)); // most recent first
}
