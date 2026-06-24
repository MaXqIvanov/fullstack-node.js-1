<template>
	<div class="header">
		<div class="section-action">
			<UiButtonMenu
				class="btn__menu"
	
			/>
		</div>
		<div class="header__wrapper">
			
		</div>
	</div>
</template>

<script setup lang="ts">
	const emits = defineEmits(['']);
</script>

<style scoped lang="scss">
	.cargos {
		display: grid;
		grid-template-columns: 1fr 1fr 1fr;
		gap: 8px;

		.cargo {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 4px;
			background-color: var(--white);
			border-radius: 16px;
			padding: 2px 4px;
			height: 64px;
			cursor: pointer;

			&__icon-wrapper {
				display: flex;
				align-items: center;
				gap: 5px;
			}

			&__title {
				display: flex;
				white-space: nowrap;
				gap: 5px;
			}

			.count {
			}

			&__active {
				border: 1.8px solid; /* резервируем место, если нужно */
				box-shadow: inset 0 0 0 2.5px #264688; /* внутренняя обводка */
			}
		}
	}
	.header {
		display: flex;
		flex-direction: column;
		gap: 20px;
		justify-content: center;
		align-items: center;
		background-color: transparent;
		padding: 20px 0px 0px 0px;
		width: 100%;

		&__wrapper {
			display: flex;
			flex-direction: column;
			width: 100%;
			max-width: 800px;
		}

		.section-cargos {
			display: flex;
			flex-direction: column;
			gap: 14px;
			width: 100%;
			margin-top: 16px;
		}

		.section-info {
			display: flex;
			align-items: center;
			width: 100%;

			.card__info-driver {
				display: flex;
				align-items: center;
				gap: 10px;
				width: 100%;
				background: linear-gradient(90deg, rgba(239, 242, 246, 0.28) 40%, rgba(185, 177, 228, 0.28) 100%);
				min-height: 40px;
				max-height: 40px;
				border-radius: 12px;
				margin-right: 11px;
				padding: 8px;

				.content {
					display: flex;
					flex-direction: column;
					gap: 3px;
					justify-content: center;
					overflow: hidden;
				}

				&:last-child {
					margin-right: 0px;
				}
			}
		}

		.section-action {
			display: flex;
			align-items: center;
			margin-left: auto;

			.btn__menu {
				margin-left: 25px;
			}
		}

		@media (max-width: $extra-sm) {
			//padding: 20px 15px;
		}
	}
</style>
