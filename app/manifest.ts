import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ugaao — grow something while you work',
    short_name: 'Ugaao',
    description:
      'A focus timer that lives in a browser tab. Pick a plant, pick a way of working, and stay in the tab.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F4EE',
    theme_color: '#4C7A3F',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
