const designSystemConfig = require('./design-system/tailwind.config.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  ...designSystemConfig,
  content: ['./index.html', './src/**/*.{ts,tsx}'],
};
