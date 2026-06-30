import { Contents } from '@jupyterlab/services';

import { listPastRuns } from '../components/vizPanel/pastRuns';

function mockContents(get: jest.Mock): Contents.IManager {
  return { get } as unknown as Contents.IManager;
}

describe('listPastRuns', () => {
  it('returns runs sorted most-recent first', async () => {
    const get = jest.fn().mockResolvedValue({
      type: 'directory',
      content: [
        {
          name: 'run-a',
          type: 'directory',
          last_modified: '2026-06-01T10:00:00Z'
        },
        {
          name: 'run-c',
          type: 'directory',
          last_modified: '2026-06-03T10:00:00Z'
        },
        {
          name: 'run-b',
          type: 'directory',
          last_modified: '2026-06-02T10:00:00Z'
        }
      ]
    });

    const runs = await listPastRuns(mockContents(get));

    expect(runs.map(r => r.runId)).toEqual(['run-c', 'run-b', 'run-a']);
  });

  it('ignores non-directory entries', async () => {
    const get = jest.fn().mockResolvedValue({
      type: 'directory',
      content: [
        {
          name: 'run-a',
          type: 'directory',
          last_modified: '2026-06-01T10:00:00Z'
        },
        {
          name: 'stray.txt',
          type: 'file',
          last_modified: '2026-06-02T10:00:00Z'
        }
      ]
    });

    const runs = await listPastRuns(mockContents(get));

    expect(runs).toHaveLength(1);
    expect(runs[0].runId).toBe('run-a');
  });

  it('returns an empty array when the runs directory is absent', async () => {
    const get = jest.fn().mockRejectedValue(new Error('404 not found'));

    const runs = await listPastRuns(mockContents(get));

    expect(runs).toEqual([]);
  });

  it('returns an empty array when the listing has no content', async () => {
    const get = jest
      .fn()
      .mockResolvedValue({ type: 'directory', content: null });

    const runs = await listPastRuns(mockContents(get));

    expect(runs).toEqual([]);
  });
});
