import { createClient } from '@sanity/client';

export const client = createClient({
  projectId: 'r5e8x9gi',
  dataset: 'production',
  // Meets are time-sensitive: read directly from Sanity so a freshly published
  // event appears on the site immediately rather than waiting for CDN cache.
  useCdn: false,
  apiVersion: '2026-03-01',
});

// Fixes the exact 'sanityClient is not exported' compilation crash
export const sanityClient = client;
export default client;
