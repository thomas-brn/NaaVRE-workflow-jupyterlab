import {
  columnIndex,
  parseCsv,
  toNumber
} from '../components/vizPanel/renderers/csv';
import {
  boundsOf,
  isLonLatBounds,
  toFeatures
} from '../components/vizPanel/renderers/geo';
import {
  imageMime,
  isRenderableImageMime
} from '../components/vizPanel/renderers/mime';

describe('parseCsv', () => {
  it('parses a simple table', () => {
    const t = parseCsv('x,y\n1,2\n3,4\n');
    expect(t.columns).toEqual(['x', 'y']);
    expect(t.rows).toEqual([
      ['1', '2'],
      ['3', '4']
    ]);
  });

  it('handles quoted fields with commas and quotes', () => {
    const t = parseCsv('name,note\n"Doe, John","say ""hi"""\n');
    expect(t.rows).toEqual([['Doe, John', 'say "hi"']]);
  });

  it('handles a quoted field containing a newline', () => {
    const t = parseCsv('a,b\n"line1\nline2",x\n');
    expect(t.rows).toEqual([['line1\nline2', 'x']]);
  });

  it('tolerates a missing trailing newline and CRLF', () => {
    const t = parseCsv('a,b\r\n1,2');
    expect(t.columns).toEqual(['a', 'b']);
    expect(t.rows).toEqual([['1', '2']]);
  });

  it('returns empty for empty input', () => {
    expect(parseCsv('')).toEqual({ columns: [], rows: [] });
  });
});

describe('toNumber', () => {
  it('parses finite numbers', () => {
    expect(toNumber('3.5')).toBe(3.5);
    expect(toNumber('-2')).toBe(-2);
  });
  it('rejects blanks and non-numbers', () => {
    expect(toNumber('')).toBeNull();
    expect(toNumber('   ')).toBeNull();
    expect(toNumber('abc')).toBeNull();
  });
});

describe('columnIndex', () => {
  it('matches exactly, then case-insensitively', () => {
    expect(columnIndex(['Date', 'Value'], 'Value')).toBe(1);
    expect(columnIndex(['Date', 'Value'], 'value')).toBe(1);
    expect(columnIndex(['Date', 'Value'], 'missing')).toBe(-1);
  });
});

describe('geo.toFeatures', () => {
  it('flattens a FeatureCollection', () => {
    const fc = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', geometry: { type: 'Point', coordinates: [1, 2] } }
      ]
    };
    expect(toFeatures(fc)).toHaveLength(1);
  });

  it('wraps a single Feature and a bare geometry', () => {
    expect(
      toFeatures({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [0, 0] }
      })
    ).toHaveLength(1);
    expect(toFeatures({ type: 'Point', coordinates: [0, 0] })).toHaveLength(1);
  });

  it('returns empty for junk', () => {
    expect(toFeatures(null)).toEqual([]);
    expect(toFeatures({ type: 'FeatureCollection' })).toEqual([]);
  });
});

describe('geo.boundsOf', () => {
  it('computes the bounding box across geometry types', () => {
    const features = toFeatures({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [0, 0],
                [2, 0],
                [2, 2],
                [0, 2],
                [0, 0]
              ]
            ]
          }
        },
        { type: 'Feature', geometry: { type: 'Point', coordinates: [5, -1] } }
      ]
    });
    expect(boundsOf(features)).toEqual({
      minX: 0,
      minY: -1,
      maxX: 5,
      maxY: 2
    });
  });

  it('returns null when there are no positions', () => {
    expect(boundsOf([])).toBeNull();
  });
});

describe('geo.isLonLatBounds', () => {
  it('accepts WGS84 lon/lat degree ranges', () => {
    expect(isLonLatBounds({ minX: -180, minY: -90, maxX: 180, maxY: 90 })).toBe(
      true
    );
    expect(
      isLonLatBounds({ minX: 4.7, minY: 52.2, maxX: 5.1, maxY: 52.5 })
    ).toBe(true);
  });

  it('rejects projected coordinates in metres (e.g. EPSG:28992)', () => {
    expect(
      isLonLatBounds({ minX: 13565, minY: 306846, maxX: 278026, maxY: 619352 })
    ).toBe(false);
  });
});

describe('mime.imageMime', () => {
  it('prefers a declared MIME type', () => {
    expect(imageMime('figure.png', 'image/webp')).toBe('image/webp');
  });

  it('falls back to the file extension', () => {
    expect(imageMime('figure.png')).toBe('image/png');
    expect(imageMime('map.PDF', '')).toBe('application/pdf');
    expect(imageMime('photo.jpg', 'png')).toBe('image/jpeg');
  });

  it('returns octet-stream for unknown extensions', () => {
    expect(imageMime('data.bin')).toBe('application/octet-stream');
  });
});

describe('mime.isRenderableImageMime', () => {
  it('accepts browser-displayable images and PDF', () => {
    expect(isRenderableImageMime('image/png')).toBe(true);
    expect(isRenderableImageMime('image/svg+xml')).toBe(true);
    expect(isRenderableImageMime('application/pdf')).toBe(true);
  });

  it('rejects TIFF and non-images', () => {
    expect(isRenderableImageMime('image/tiff')).toBe(false);
    expect(isRenderableImageMime('text/csv')).toBe(false);
  });
});
