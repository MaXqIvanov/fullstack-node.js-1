<template>
	<div class="tradingview-widget-container">
		<div class="tradingview-widget-container__widget"></div>
		<div class="tradingview-widget-copyright">
			<a
				href="https://www.tradingview.com/ "
				rel="noopener nofollow"
				target="_blank"
			>
				<span class="blue-text">Track all markets on TradingView</span>
			</a>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { onMounted, watch } from 'vue';
	import { useBaseStore } from '~/store/base.store';

	const props = withDefaults(
		defineProps<{
			coin: string;
			height?: string;
			heightLapTop?: string;
		}>(),
		{
			height: '250px',
			heightLapTop: '350px'
		}
	);

	const { locale } = useI18n();
	const baseStore = useBaseStore();
	const isNeedHideSideBar = computed(() => window.innerWidth < 600);
	const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

	const createTradingViewWidget = () => {

		const existingScript = document.querySelector('#tradingview-script');
		if (existingScript) {
			existingScript.remove();
		}


		const script = document.createElement('script');
		script.id = 'tradingview-script';
		script.type = 'text/javascript';
		script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
		script.async = true;

	
		script.textContent = JSON.stringify({
			symbol: `Bybit:${props.coin}`,
			chartOnly: false,
			locale: locale.value,
			theme: baseStore.theme,
			autosize: true,
			showVolume: true,
			interval: '60',
			timezone: userTimeZone || 'Europe/Moscow',
			style: '1',
			allow_symbol_change: false,
			support_host: 'https://www.tradingview.com',
			hide_side_toolbar: isNeedHideSideBar.value
		});

		document.querySelector('.tradingview-widget-container__widget')?.appendChild(script);
	};

	onMounted(() => {
		createTradingViewWidget();
	});

	watch(
		() => props.coin,
		() => {
			createTradingViewWidget();
		}
	);
</script>

<style scoped lang="scss">
	.tradingview-widget-container {
		position: relative;
		width: 100%;
		height: v-bind(height);
	}

	.tradingview-widget-container__widget {
		width: 100%;
		height: v-bind(height);
	}

	.blue-text {
		color: #2962ff;
		text-decoration: none;
	}

	@media (min-width: $xl) {
		.tradingview-widget-container {
			height: v-bind(heightLapTop)
		}

		.tradingview-widget-container__widget {
			height: v-bind(heightLapTop);
		}
	}
</style>
