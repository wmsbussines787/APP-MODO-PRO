export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#0a0a0f',
        panel: '#111820',
        line: '#1e3a5f',
        cyan: '#00d4ff',
        mint: '#00ff94',
      },
      boxShadow: {
        glow: '0 24px 80px rgba(0, 212, 255, 0.12)',
      },
    },
  },
  plugins: [],
};
