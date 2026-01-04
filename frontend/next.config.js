const withNextIntl = require('next-intl/plugin')(
  // Path to i18n config
  './src/i18n.ts'
);

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withNextIntl(nextConfig);
