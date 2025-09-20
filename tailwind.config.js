export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  safelist: [
    'bg-sidebar-light',
    'bg-sidebar-dark',
    'text-text-light',
    'text-text-muted',
    'border-sidebar-dark'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef5ff',
          100: '#d6e4ff',
          200: '#a9c8ff',
          300: '#72a7ff',
          400: '#3f85ff',
          500: '#1765ff',    // main button, active link
          600: '#004fd1',
          700: '#003fad',
          800: '#002f8a',
          900: '#001e66'
        },
        sidebar: {
          light: '#102A43', // updated to requested color (dark blue-black)
          dark: '#1b314c',  // hover effect a bit lighter
        },
        text: {
          light: '#ffffff',
          muted: '#a0aec0',
        },
        accent: '#00b3ff',    // highlight/hover
      },
    },
  },
  plugins: [],
}