/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary Brand
        'artha-navy': '#0F2744',
        'artha-navy-light': '#1A3A62',
        'artha-navy-muted': '#243F6B',
        
        // Accent & Action
        'savings-green': '#00A86B',
        'savings-green-dark': '#00875A',
        'savings-green-light': '#00C47D',
        'savings-green-pale': '#E6F9F2',
        'alert-amber': '#F59E0B',
        'alert-amber-pale': '#FEF3C7',
        'danger-red': '#EF4444',
        'danger-red-pale': '#FEE2E2',
        'insight-blue': '#3B82F6',
        'insight-blue-pale': '#EFF6FF',
        
        // Surface & Background
        'canvas': '#FFFFFF',
        'canvas-white': '#FFFFFF',
        'surface-soft': '#F8FAFC',
        'surface-mid': '#F1F5F9',
        'surface-border': '#E2E8F0',
        'surface-dark': '#0F2744',
        
        // Text & Iconography
        'text-primary': '#0F172A',
        'text-secondary': '#475569',
        'text-tertiary': '#94A3B8',
        'text-inverse': '#FFFFFF',
        'icon-primary': '#0F172A',
        'icon-secondary': '#64748B',
        'icon-inverse': '#FFFFFF',
        'icon-green': '#00A86B',
        'icon-red': '#EF4444',
      },
      fontFamily: {
        'jakarta': ['PlusJakartaSans'],
        'jakarta-medium': ['PlusJakartaSans-Medium'],
        'jakarta-semibold': ['PlusJakartaSans-SemiBold'],
        'jetbrains': ['JetBrainsMono'],
        'jetbrains-medium': ['JetBrainsMono-Medium'],
      },
      spacing: {
        'space-0': '0px',
        'space-1': '4px',
        'space-2': '8px',
        'space-3': '12px',
        'space-4': '16px',
        'space-5': '20px',
        'space-6': '24px',
        'space-7': '32px',
        'space-8': '40px',
        'space-9': '48px',
        'space-10': '64px',
      },
      borderRadius: {
        'button': '12px',
        'card': '16px',
        'sheet': '24px',
        'pill': '100px',
      },
      fontSize: {
        'h1': ['24px', { lineHeight: '1.28', letterSpacing: '-0.3px', fontWeight: '600' }],
        'h2': ['20px', { lineHeight: '1.30', letterSpacing: '-0.2px', fontWeight: '600' }],
        'h3': ['17px', { lineHeight: '1.35', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '1.50', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '1.50', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.46', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '1.43', letterSpacing: '0.1px', fontWeight: '500' }],
        'label-md': ['12px', { lineHeight: '1.33', letterSpacing: '0.5px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '1.27', letterSpacing: '0.5px', fontWeight: '500' }],
        'amount-lg': ['28px', { lineHeight: '1.20', letterSpacing: '-0.3px', fontWeight: '500' }],
        'amount-md': ['18px', { lineHeight: '1.30', letterSpacing: '-0.2px', fontWeight: '500' }],
        'amount-sm': ['14px', { lineHeight: '1.43', letterSpacing: '0px', fontWeight: '400' }],
        'amount-micro': ['12px', { lineHeight: '1.33', letterSpacing: '0px', fontWeight: '400' }],
      },
    },
  },
  plugins: [],
};
