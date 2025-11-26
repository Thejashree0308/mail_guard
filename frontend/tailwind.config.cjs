/**** Tailwind config for MailGuard cyber UI ****/
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0D0D0E',
        accent: '#00E5FF',
        accentSoft: 'rgba(0,229,255,0.35)',
        danger: '#FF3366',
        warning: '#FFB648',
        ok: '#42FF9E'
      }
    }
  },
  plugins: []
};
