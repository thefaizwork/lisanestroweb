import type { NextConfig } from 'next';
const config: NextConfig = { poweredByHeader: false, serverExternalPackages: ['sharp', 'busboy'], experimental: { proxyClientMaxBodySize: '1gb' } };
export default config;
