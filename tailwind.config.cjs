module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        'lora': ['Lora', 'serif'],
      },
      fontSize: {
        'nav': '16px',
      },
      lineHeight: {
        'nav': '100%',
      },
      letterSpacing: {
        'nav': '0%',
      },
      animation: {
        'slide-down': 'slide-down 0.3s ease-out',
      },
      keyframes: {
        'slide-down': {
          '0%': { transform: 'translate(-50%, -100%)', opacity: 0 },
          '100%': { transform: 'translate(-50%, 0)', opacity: 1 },
        },
      },
      colors: {
        sidebar: {
          inactive: '#A3A3A3',
          active: '#FFFFFF',
        }
      },
    },
  },
  plugins: [],
}