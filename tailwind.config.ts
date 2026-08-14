import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		screens: {
			xs: "475px",
			sm: "640px",
			md: "768px",
			lg: "1024px",
			xl: "1280px",
			"2xl": "1400px",
		},
		extend: {
			colors: {
				violet: { 50: '#F5F3FF', 100: '#EDE9FE', 200: '#DDD6FE', 300: '#C4B5FD', 400: '#A78BFA', 500: '#8B5CF6', 600: '#7C3AED', 700: '#6D28D9', 800: '#5B21B6', 900: '#4C1D95', 950: '#2E1065' },
				pink: { 50: '#FDF2F8', 100: '#FCE7F3', 200: '#FBCFE8', 300: '#F9A8D4', 400: '#F472B6', 500: '#EC4899', 600: '#DB2777', 700: '#BE185D', 800: '#9D174D', 900: '#831843' },
				aurora: { 400: '#34D399', 500: '#10B981', 600: '#059669' },
				coral: { 50: '#FFF7ED', 100: '#FFEDD5', 200: '#FED7AA', 300: '#FDBA74', 400: '#FB923C', 500: '#F97316', 600: '#EA580C', 700: '#C2410C', 800: '#9A3412', 900: '#7C2D12' },
				ink: { 50: '#F6F7FA', 100: '#EBEDF3', 200: '#D8DCE6', 300: '#B7BECE', 400: '#8B93A8', 500: '#666F87', 600: '#4C5470', 700: '#3A4058', 800: '#262B3D', 900: '#171A26', 925: '#121322', 950: '#0D0F17', 975: '#080910' },

				/* === CORE UI COLORS === */
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',

				/* === PRIMARY BRAND COLORS === */
				primary: {
					50: 'hsl(var(--primary-50))',
					100: 'hsl(var(--primary-100))',
					DEFAULT: 'hsl(var(--primary-500))',
					500: 'hsl(var(--primary-500))',
					600: 'hsl(var(--primary-600))',
					700: 'hsl(var(--primary-700))',
					900: 'hsl(var(--primary-900))',
					foreground: 'hsl(var(--primary-foreground))',
					soft: 'hsl(var(--primary-soft))',
					text: 'hsl(var(--primary-text))'
				},

				/* === EDUCATIONAL PSYCHOLOGY COLORS === */
				secondary: {
					100: 'hsl(var(--secondary-100))',
					DEFAULT: 'hsl(var(--secondary-500))',
					500: 'hsl(var(--secondary-500))',
					700: 'hsl(var(--secondary-700))',
					foreground: 'hsl(var(--secondary-foreground))'
				},

				success: {
					100: 'hsl(var(--success-100))',
					DEFAULT: 'hsl(var(--success-500))',
					500: 'hsl(var(--success-500))',
					700: 'hsl(var(--success-700))'
				},

				warning: {
					100: 'hsl(var(--warning-100))',
					DEFAULT: 'hsl(var(--warning-500))',
					500: 'hsl(var(--warning-500))',
					700: 'hsl(var(--warning-700))'
				},

				/* === QUIZ FEEDBACK COLORS === */
				/* Research: Red causes test anxiety, amber is neutral feedback */
				quiz: {
					correct: 'hsl(var(--quiz-correct))',
					'correct-foreground': 'hsl(var(--quiz-correct-foreground))',
					incorrect: 'hsl(var(--quiz-incorrect))',
					'incorrect-foreground': 'hsl(var(--quiz-incorrect-foreground))'
				},

				/* === SEMANTIC COLORS === */
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},

				/* === SIDEBAR COLORS === */
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},

				/* === GLASSMORPHISM BACKGROUND SYSTEM === */
				glass: {
					primary: 'hsl(var(--bg-primary))',
					secondary: 'hsl(var(--bg-secondary))',
					tertiary: 'hsl(var(--bg-tertiary))',
					morph: 'hsl(var(--bg-glassmorphism))'
				},

				/* === TEXT HIERARCHY === */
				text: {
					primary: 'hsl(var(--text-primary))',
					secondary: 'hsl(var(--text-secondary))',
					tertiary: 'hsl(var(--text-tertiary))',
					accent: 'hsl(var(--text-accent))',
					inverse: 'hsl(var(--text-inverse))'
				},

				/* === INTERACTIVE BUTTONS === */
				btn: {
					primary: 'hsl(var(--btn-primary))',
					secondary: 'hsl(var(--btn-secondary))',
					success: 'hsl(var(--btn-success))',
					warning: 'hsl(var(--btn-warning))'
				},

				/* === DATA VISUALIZATION === */
				chart: {
					primary: 'hsl(var(--chart-primary))',
					secondary: 'hsl(var(--chart-secondary))',
					tertiary: 'hsl(var(--chart-tertiary))',
					accent: 'hsl(var(--chart-accent))'
				},

				/* === LEGACY SUPPORT === */
				teal: {
					50: 'hsl(var(--primary-50))',
					100: 'hsl(var(--primary-100))',
					500: 'hsl(var(--primary-500))',
					600: 'hsl(var(--primary-600))',
					700: 'hsl(var(--primary-700))',
					900: 'hsl(var(--primary-900))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'blink': { '0%, 80%, 100%': { opacity: '0.2' }, '40%': { opacity: '1' } },
				'pulse-ring': { '0%': { transform: 'scale(0.9)', opacity: '0.7' }, '80%': { transform: 'scale(1.6)', opacity: '0' }, '100%': { opacity: '0' } },
				'gradient-shift': { '0%, 100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
				'float': { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
				'spin-slow': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
				'marquee': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
				'border-glow': { '0%, 100%': { boxShadow: '0 0 20px -6px rgb(99 102 241 / 0.3)' }, '50%': { boxShadow: '0 0 30px -4px rgb(139 92 246 / 0.5)' } },

				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'fadeIn': {
					'0%': { opacity: '0', transform: 'translateY(5px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'slideUp': {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'pulseGlow': {
					'0%, 100%': { boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' },
					'50%': { boxShadow: '0 0 40px hsl(var(--primary) / 0.5)' }
				}
			},
			animation: {
				'blink': 'blink 1.4s infinite both',
				'pulse-ring': 'pulse-ring 1.6s cubic-bezier(0.2,0.6,0.4,1) infinite',
				'gradient-shift': 'gradient-shift 4s ease infinite',
				'float': 'float 6s ease-in-out infinite',
				'spin-slow': 'spin-slow 20s linear infinite',
				'marquee': 'marquee 40s linear infinite',
				'border-glow': 'border-glow 3s ease-in-out infinite',

				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fadeIn 0.5s ease-out',
				'slide-up': 'slideUp 0.3s ease-out',
				'pulse-glow': 'pulseGlow 2s ease-in-out infinite'
			},
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif'],
				display: ['Cal Sans', 'Inter', 'system-ui', 'sans-serif']
			},
			boxShadow: {
				'soft': '0 1px 2px 0 rgb(23 26 38 / 0.04), 0 1px 8px -2px rgb(23 26 38 / 0.06)',
				'card-bolt': '0 2px 4px -1px rgb(23 26 38 / 0.04), 0 8px 24px -4px rgb(23 26 38 / 0.08)',
				'lift': '0 12px 32px -8px rgb(23 26 38 / 0.18)',
				'glow-cyan': '0 0 24px -4px rgb(34 211 238 / 0.45)',
				'glow-violet': '0 0 24px -4px rgb(139 92 246 / 0.45)',
				'glow-pink': '0 0 24px -4px rgb(236 72 153 / 0.4)',

				'elegant': 'var(--shadow-elegant)',
				'glow': 'var(--shadow-glow)'
			},
			backgroundImage: {
				'gradient-primary': 'var(--gradient-primary)',
				'gradient-subtle': 'var(--gradient-subtle)'
			}
		}
	},
	plugins: [animate],
} satisfies Config;
