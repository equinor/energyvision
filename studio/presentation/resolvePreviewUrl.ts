export const resolvePreviewUrl = async (origin: string, dataset: string) => {
  if (origin.includes('localhost')) {
    return 'http://localhost:3000';
  }
  if (dataset === 'global-development') {
    return 'https://web-global-development-equinor-web-sites-dev.c2.radix.equinor.com';
  }

  let radixEnvironment: string | undefined;
  try {
    const response = await fetch(new URL('/api/studio-environment', origin));
    if (
      response.ok &&
      response.headers.get('content-type')?.includes('application/json')
    ) {
      const environment: unknown = await response.json();
      if (
        typeof environment === 'object' &&
        environment !== null &&
        'radixEnvironment' in environment
      ) {
        if (typeof environment.radixEnvironment === 'string') {
          radixEnvironment = environment.radixEnvironment;
        } else if (environment.radixEnvironment !== null) {
          console.warn('Invalid Radix environment response');
        }
      } else {
        console.warn('Invalid Radix environment response');
      }
    } else if (!response.ok && response.status !== 404) {
      console.warn('Unable to read the Radix environment:', response.status);
    }
  } catch (error) {
    console.warn('Unable to read the Radix environment:', error);
  }

  const hostname = new URL(origin).hostname;
  const isProduction = radixEnvironment
    ? radixEnvironment === 'prod' || radixEnvironment === 'production'
    : hostname.includes('equinor-web-sites-prod') ||
      hostname === 'equinor.sanity.studio' ||
      hostname === 'equinor-restricted.sanity.studio';
  const env = isProduction ? 'prod' : 'preprod';
  return `https://web${dataset !== 'global' ? `-${dataset}` : ''}-equinor-web-sites-${env}.c2.radix.equinor.com`;
};
