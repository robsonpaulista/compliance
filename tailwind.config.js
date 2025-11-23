/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        // Paleta do gradiente amarelo-laranja-vermelho
        gradient: {
          yellow: '#FFE135',      // Amarelo claro
          'orange-light': '#FFB84D', // Laranja claro
          'orange': '#FF7F50',     // Laranja médio (coral)
          'orange-dark': '#FF6B35', // Laranja escuro
          'orange-red': '#FF4500',  // Laranja-vermelho
          red: '#DC143C',          // Vermelho
        },
      },
    },
  },
  safelist: [
    'border-gradient-orange',
    'bg-gradient-orange',
    'text-gradient-orange',
    'text-gradient-orange-dark',
    'hover:bg-gradient-orange-dark',
    'focus:ring-gradient-orange',
    'bg-gradient-orange/10',
    'bg-gradient-yellow/20',
    'bg-gradient-orange-light/20',
    'bg-gradient-red/20',
    'bg-gradient-orange/20',
  ],
  plugins: [],
}

