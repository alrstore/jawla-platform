/** إعداد Tailwind — يقرأ الألوان والخطوط من theme.json (الملف المركزي الوحيد). */
/* eslint-disable @typescript-eslint/no-var-requires */
const theme = require('./theme.json');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: theme.colors.blue,
          blue2: theme.colors.blue2,
          night: theme.colors.night,
          night2: theme.colors.night2,
          nightMid: theme.colors.nightMid,
          surface: theme.colors.surface,
          red: theme.colors.red,
          gold: theme.colors.gold,
          mint: theme.colors.mint,
          violet: theme.colors.violet,
          pink: theme.colors.pink,
        },
        ink: theme.colors.text,
        muted: theme.colors.muted,
      },
      fontFamily: {
        display: ['Cairo', 'Almarai', 'sans-serif'],
        body: ['Almarai', 'Cairo', 'sans-serif'],
        latin: ['Archivo', 'Cairo', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient':
          'linear-gradient(135deg, #0077FF, #00B7FF)',
        'night-gradient':
          'linear-gradient(180deg, #04122E, #030B1F 55%, #04122E)',
      },
      borderColor: {
        surface: 'rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
