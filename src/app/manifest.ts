import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TaniAfrika',
    short_name: 'TaniAfrika',
    description: 'Moving and delivery marketplace across Kenya.',
    start_url: '/client',
    display: 'standalone',
    background_color: '#F7F1E5',
    theme_color: '#006044',
    orientation: 'portrait',
  };
}
