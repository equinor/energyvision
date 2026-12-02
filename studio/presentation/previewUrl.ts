import { dataset } from '../sanity.client';

export function getPreviewOrigin() {
  if (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  ) {
    return 'http://localhost:3000';
  }

  const environment = window.location.hostname.includes(
    'equinor-web-sites-preprod',
  )
    ? 'preprod'
    : 'prod';

  if (dataset === 'global') {
    return `https://web-equinor-web-sites-${environment}.c2.radix.equinor.com`;
  }

  if (dataset === 'global-development') {
    return 'https://web-global-development-equinor-web-sites-dev.c2.radix.equinor.com';
  }

  return `https://web-${dataset}-equinor-web-sites-${environment}.c2.radix.equinor.com`;
}
