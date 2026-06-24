// https://nuxt.com/docs/api/configuration/nuxt-config
import { config } from './runtime.config';
import path from 'path';
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons';

const isMobileBuild = process.env.MOBILE_BUILD === 'true';
const isDev = import.meta.dev;

export default defineNuxtConfig({
	compatibilityDate: '2026-06-23',
	ssr: !isMobileBuild,
	sourcemap: {
		server: false,
		client: false
	},
	pinia: {
		storesDirs: ['@/store', 'pinia']
	},
	experimental: {},
	devtools: { enabled: true },
	routeRules: {},
	css: ['@/css/app.scss'],
	components: {
		dirs: ['~/components/']
	},
	runtimeConfig: {
		public: config
	},
	nitro: {
		minify: true,
		compressPublicAssets: true
	},
	vite: {
		esbuild: {
			drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []
		},
		build: {
			target: 'esnext',
			cssCodeSplit: true,
			minify: 'esbuild'
		},
		assetsInclude: [],
		css: {
			devSourcemap: true,
			preprocessorOptions: {
				scss: {
					additionalData: `@use "@/css/variables.scss" as *; @use "@/css/mixins.scss" as *;`
				}
			}
		},
		plugins: [
			createSvgIconsPlugin({
				iconDirs: [path.resolve(process.cwd(), './app/assets/svg/icon')],
				symbolId: '[name]',
				inject: 'body-first'
			}) as any
		]
	},
	app: {
		head: {
			title: '',
			htmlAttrs: {
				lang: 'ru',
				'data-theme': 'light',
				style: 'color-scheme: only light;'
			},
			meta: [
				{
					name: 'viewport',
					content: 'width=device-width, initial-scale=1, viewport-fit=cover'
				},
				{
					name: 'color-scheme',
					content: 'only light'
				},
				{
					name: 'theme-color',
					content: '#ffffff'
				},
				{
					name: 'supported-color-schemes',
					content: 'light'
				},
				{
					name: 'description',
					content: ''
				},
				{
					name: 'keywords',
					content: ''
				},
				{ property: 'og:type', content: 'website' },
				{ property: 'og:url', content: '' },
				{ property: 'og:title', content: '' },
				{
					property: 'og:description',
					content: ''
				},
				{ property: 'og:image', content: '' },
				{ property: 'og:locale', content: 'ru_RU' },

				{ 'http-equiv': 'X-UA-Compatible', content: 'IE=edge' }
			],
			link: [
				{
					rel: 'icon',
					type: 'image/x-icon',
					href: '/favicon.ico'
				},
				{
					rel: 'icon',
					type: 'image/svg+xml',
					href: '/favicon.svg'
				}
			],
			script: []
		}
	},
	image: {
		provider: isMobileBuild ? 'none' : 'ipx'
	},
	modules: ['@pinia/nuxt', '~/modules/build-cache', '@nuxt/icon', '@nuxt/image'],

	icon: {
		provider: 'server',
		size: '20px',
		class: 'icon',
		mode: 'svg',
		serverBundle: 'auto',
		clientBundle: {
			scan: true,
			includeCustomCollections: true,
			icons: []
		}
	},

	plugins: ['~/plugins/error-handler']
});
