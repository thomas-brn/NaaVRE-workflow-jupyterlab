import { specialCells, FDO_VIZ_KINDS } from '../utils/specialCells';

describe('specialCells — fdo-writer', () => {
  const fdoWriter = specialCells.find(c => c.url === 'fdo-writer')!;

  it('is defined', () => {
    expect(fdoWriter).toBeDefined();
  });

  it('has type fdo-writer', () => {
    expect(fdoWriter.type).toBe('fdo-writer');
  });

  it('has a single fdo_input port', () => {
    expect(fdoWriter.inputs).toHaveLength(1);
    expect(fdoWriter.inputs[0].name).toBe('fdo_input');
  });

  it('has no outputs', () => {
    expect(fdoWriter.outputs).toHaveLength(0);
  });

  it('declares run_id as a param', () => {
    const paramNames = fdoWriter.params.map(p => p.name);
    expect(paramNames).toContain('run_id');
  });
});

describe('FDO_VIZ_KINDS', () => {
  it('contains the predefined renderer kinds', () => {
    expect(FDO_VIZ_KINDS.length).toBeGreaterThan(0);
    for (const kind of ['xy-plot', 'map', 'table', 'image', 'html']) {
      expect(FDO_VIZ_KINDS).toContain(kind);
    }
  });
});
