<template>
	<div class="container">
		<Header />
		<div
			class="wrapper"
			:style="{ backgroundColor: $router.currentRoute.value.meta.customColorBg || 'transparent' }"
		>
			<slot />
		</div>
	</div>
</template>

<script setup lang="ts">


</script>

<style scoped lang="scss">
	.container {
		min-height: 100vh;
		display: grid;
		justify-items: center;
		grid-template-columns: 1fr;
		grid-template-rows: max-content 1fr;
		column-gap: 30px;
		padding: 0px 20px 20px 20px;
		background: var(--bg-primary);

		.wrapper {
			border-radius: 20px;
			max-width: 800px;
			width: 100%;
		}

		.header {
			grid-row: 1/1;
			min-height: 48px;
		}

		.sidebar {
			min-height: calc($full-screen-min-height-default - 15px);
			grid-row: 1/3;
			background: var(--white);
			border-radius: 20px;
			border-top-left-radius: 0;
			border-top-right-radius: 0;
			padding: 25px;

			.ui-button {
				padding: 0;
				width: 100%;
			}
		}
	}
</style>
