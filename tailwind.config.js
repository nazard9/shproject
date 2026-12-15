/** Tokens copied from the Figma file's color & text styles. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        black: '#000000',                 // Primary / Black
        'green-d': '#86BC25',             // Primary / Green D.
        'green-a': '#26890D',             // Primary / Accessible Green
        'green-bg': '#E5F1E2',
        'blue-a': '#007CB0',              // Primary / Accessible Blue
        'blue-bg': '#E0F4FB',
        red: '#DA291C',                   // Functional / Red
        'red-bg': '#FBE5E4',
        'orange-bg': '#FDF1E0',
        'blue-pressed': '#D6EAF2',        // Additional / Accessible Blue Pressed
        'green-5': '#009A44',             // Secondary / Green 5
        orange: '#ED8B00',                // Functional / Orange
        yellow: '#FFCD00',                // inline warning border
        'gray-11': '#53565A',             // Secondary / Cool Gray 11
        'gray-10': '#63666A',             // Secondary / Cool Gray 10
        'gray-9': '#75787B',              // Secondary / Cool Gray 9
        'gray-6': '#A7A8AA',              // Secondary / Cool Gray 6
        'gray-2': '#D0D0CE',              // Secondary / Cool Gray 2
        'outline-hover': '#EBEBEB',       // Additional / Outline Grey / Hovered
        'gray-bg': '#F5F5F5',             // Additional / Gray Background
        page: '#FAFAFA',                  // Background
      },
      fontFamily: { sans: ['"Open Sans"', 'system-ui', 'sans-serif'] },
      fontSize: {
        tiny: ['10px', { lineHeight: '16px', letterSpacing: '0.5px' }],   // Content / TINY B10-16
        caption: ['12px', '16px'],                                         // Content / Caption 12-16
        btn: ['12px', { lineHeight: '24px', letterSpacing: '0.5px' }],     // UI / BUTTON SMALL SB12-24
        'btn-md': ['14px', { lineHeight: '24px', letterSpacing: '0.5px' }],// UI / BUTTON MEDIUM SB14-24
        body: ['14px', '24px'],                                            // Content / Body 14-24
        label: ['14px', '18px'],
        subtitle: ['16px', '24px'],                                        // Content / 1 Subtitle SB16-24
        header: ['20px', '24px'],                                          // Content / 6 Header SB20-24
        stat: ['24px', '32px'],
      },
      boxShadow: { flyout: '-8px 0 24px rgba(0,0,0,0.08)' },
      keyframes: {
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'fade-up': { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'slide-in': 'slide-in .25s cubic-bezier(.2,.8,.2,1)',
        'fade-up': 'fade-up .4s ease both',
      },
    },
  },
  plugins: [],
}
