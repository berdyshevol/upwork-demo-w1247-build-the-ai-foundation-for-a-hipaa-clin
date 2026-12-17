import type { Config } from 'tailwindcss';

// Tailwind v4 reads its theme from app/globals.css; this file documents content paths.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
};

export default config;
