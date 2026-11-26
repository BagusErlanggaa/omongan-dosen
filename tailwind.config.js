// Ganti font di sini dan di index.html
const font = ['Inter', 'system-ui', 'sans-serif']
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { paper: '#FFFFFF' }, fontFamily: { sans: font, serif: font } } }
}