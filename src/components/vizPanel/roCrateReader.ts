export type VizKind = 'xy-plot' | 'map' | 'table' | 'custom';

export interface IRoCrateOutput {
  id: string;
  encodingFormat: string;
  vizKind: VizKind;
  vizConfig?: Record<string, unknown>;
}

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
