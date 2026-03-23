import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    "./index.html",
    "./app/src/**/*.{js,jsx,ts,tsx}",
  ],
  plugins: [
    require("tailwindcss-animate"),
  ],
};

export default config;
