// Determines which renderer component (see renderers/OutputRenderer.tsx)
// handles a given output. Set by the fdo-writer special cell at run time
// (see NaaVRE-workflow-service app/templates/fdo_writer_logic.j2) as the
// `naavre:vizKind` custom property on the File entity.
export type VizKind = 'xy-plot' | 'map' | 'table' | 'image' | 'html' | 'custom';

// Flat, UI-friendly view of one visualizable output declared in the crate.
export interface IRoCrateOutput {
  id: string;
  encodingFormat: string;
  vizKind: VizKind;
  vizConfig?: Record<string, unknown>;
}

/**
 * Extracts the outputs the fdo-writer block wants visualized from an
 * ro-crate-metadata.json document (RO-Crate is JSON-LD: entities live in a
 * flat `@graph` array and reference each other by `@id`, no nesting).
 *
 * Only File entities carrying a `naavre:vizKind` custom property are
 * considered "outputs" here — a crate may contain other files (inputs,
 * provenance) that aren't meant to be shown in the panel.
 */
export function parseRoCrate(json: unknown): IRoCrateOutput[] {
  if (!json || typeof json !== 'object') {
    return [];
  }
  const root = json as Record<string, unknown>;
  const graph = root['@graph'];
  if (!Array.isArray(graph)) {
    return [];
  }
  return graph
    .filter((entity: unknown): entity is Record<string, unknown> => {
      if (!entity || typeof entity !== 'object') {
        return false;
      }
      const e = entity as Record<string, unknown>;
      const type = e['@type'];
      // @type can be a single string or an array of types in JSON-LD.
      const isFile =
        type === 'File' || (Array.isArray(type) && type.includes('File'));
      return isFile && typeof e['naavre:vizKind'] === 'string';
    })
    .map(e => ({
      id: String(e['@id'] ?? ''),
      encodingFormat: String(e['encodingFormat'] ?? ''),
      vizKind: (e['naavre:vizKind'] as VizKind) ?? 'custom',
      vizConfig: e['naavre:vizConfig'] as Record<string, unknown> | undefined
    }));
}
