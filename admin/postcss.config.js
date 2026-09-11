import { createRequire } from 'module';

const require = createRequire(import.meta.url);

let autoprefixerPkg = null;
try {
  autoprefixerPkg = require('autoprefixer');
} catch (e) {
  // autoprefixer not installed
}

const plugins = {};
try {
  // Prefer the Tailwind PostCSS adapter if installed
  require.resolve('@tailwindcss/postcss');
  plugins.tailwindcss = {};
} catch (e) {
  // adapter not installed; skip Tailwind plugin to avoid runtime errors
}
if (autoprefixerPkg) plugins.autoprefixer = {};

export default { plugins };
