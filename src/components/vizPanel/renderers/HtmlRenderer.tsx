import React from 'react';
import Box from '@mui/material/Box';

// Standalone HTML output (folium maps, plotly/bokeh figures…) rendered in a
// sandboxed iframe. `allow-scripts` without `allow-same-origin` gives the
// document an opaque origin: its scripts run (and may load their libraries
// from a CDN) but cannot touch the JupyterLab session, cookies or API.

export function HtmlRenderer({ text, name }: { text: string; name: string }) {
  return (
    <Box
      component="iframe"
      srcDoc={text}
      title={name}
      sandbox="allow-scripts allow-popups"
      sx={{
        width: '100%',
        height: 480,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        background: '#fff'
      }}
    />
  );
}
