import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: {} },
  plugins: [
    require('@tailwindcss/typography'), // ← tambahkan
  ],
};

export default config;