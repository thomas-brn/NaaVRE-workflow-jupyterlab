// MIME resolution for the image renderer: the crate's encodingFormat wins
// when usable, the file extension is the fallback.

const EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  pdf: 'application/pdf'
};

export function isRenderableImageMime(mime: string): boolean {
  return (
    (mime.startsWith('image/') && mime !== 'image/tiff') ||
    mime === 'application/pdf'
  );
}

/**
 * Resolve the MIME type of an image output from its declared encodingFormat
 * (free-text field in the composer form) or, failing that, its file name.
 */
export function imageMime(fileName: string, encodingFormat?: string): string {
  const declared = (encodingFormat ?? '').trim().toLowerCase();
  if (declared.includes('/')) {
    return declared;
  }
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  return EXT_TO_MIME[ext] ?? 'application/octet-stream';
}
