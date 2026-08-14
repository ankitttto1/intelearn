import re
import os

filepath = r'c:\Users\HP\Downloads\intelearn (1)\intelearn\tailwind.config.ts'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Missing colors to add inside the `colors: {` block
missing_colors = """
				violet: { 50: '#F5F3FF', 100: '#EDE9FE', 200: '#DDD6FE', 300: '#C4B5FD', 400: '#A78BFA', 500: '#8B5CF6', 600: '#7C3AED', 700: '#6D28D9', 800: '#5B21B6', 900: '#4C1D95', 950: '#2E1065' },
				pink: { 50: '#FDF2F8', 100: '#FCE7F3', 200: '#FBCFE8', 300: '#F9A8D4', 400: '#F472B6', 500: '#EC4899', 600: '#DB2777', 700: '#BE185D', 800: '#9D174D', 900: '#831843' },
				aurora: { 400: '#34D399', 500: '#10B981', 600: '#059669' },
				coral: { 50: '#FFF7ED', 100: '#FFEDD5', 200: '#FED7AA', 300: '#FDBA74', 400: '#FB923C', 500: '#F97316', 600: '#EA580C', 700: '#C2410C', 800: '#9A3412', 900: '#7C2D12' },
				ink: { 50: '#F6F7FA', 100: '#EBEDF3', 200: '#D8DCE6', 300: '#B7BECE', 400: '#8B93A8', 500: '#666F87', 600: '#4C5470', 700: '#3A4058', 800: '#262B3D', 900: '#171A26', 925: '#121322', 950: '#0D0F17', 975: '#080910' },
"""
content = re.sub(r'(colors:\s*\{)', r'\1' + missing_colors, content)

missing_shadows = """
				'soft': '0 1px 2px 0 rgb(23 26 38 / 0.04), 0 1px 8px -2px rgb(23 26 38 / 0.06)',
				'card-bolt': '0 2px 4px -1px rgb(23 26 38 / 0.04), 0 8px 24px -4px rgb(23 26 38 / 0.08)',
				'lift': '0 12px 32px -8px rgb(23 26 38 / 0.18)',
				'glow-cyan': '0 0 24px -4px rgb(34 211 238 / 0.45)',
				'glow-violet': '0 0 24px -4px rgb(139 92 246 / 0.45)',
				'glow-pink': '0 0 24px -4px rgb(236 72 153 / 0.4)',
"""
content = re.sub(r'(boxShadow:\s*\{)', r'\1' + missing_shadows, content)

missing_keyframes = """
				'blink': { '0%, 80%, 100%': { opacity: '0.2' }, '40%': { opacity: '1' } },
				'pulse-ring': { '0%': { transform: 'scale(0.9)', opacity: '0.7' }, '80%': { transform: 'scale(1.6)', opacity: '0' }, '100%': { opacity: '0' } },
				'gradient-shift': { '0%, 100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
				'float': { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
				'spin-slow': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
				'marquee': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
				'border-glow': { '0%, 100%': { boxShadow: '0 0 20px -6px rgb(99 102 241 / 0.3)' }, '50%': { boxShadow: '0 0 30px -4px rgb(139 92 246 / 0.5)' } },
"""
content = re.sub(r'(keyframes:\s*\{)', r'\1' + missing_keyframes, content)

missing_animation = """
				'blink': 'blink 1.4s infinite both',
				'pulse-ring': 'pulse-ring 1.6s cubic-bezier(0.2,0.6,0.4,1) infinite',
				'gradient-shift': 'gradient-shift 4s ease infinite',
				'float': 'float 6s ease-in-out infinite',
				'spin-slow': 'spin-slow 20s linear infinite',
				'marquee': 'marquee 40s linear infinite',
				'border-glow': 'border-glow 3s ease-in-out infinite',
"""
content = re.sub(r'(animation:\s*\{)', r'\1' + missing_animation, content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

print('Tailwind config updated')
