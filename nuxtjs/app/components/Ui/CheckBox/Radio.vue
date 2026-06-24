<template>
	<label
		class="custom-radio"
		:class="{ switch_disabled: isDisabled }"
	>
		<input
			type="radio"
			:checked="modelValue"
			:disabled="isDisabled"
			class="custom-radio__input"
		/>
		<span class="custom-radio__indicator"></span>
		<TypographyKTypographyBody4
			:color="labelColor"
			font-type="medium"
			class="custom-radio__label"
			v-if="label"
			>{{ label }}</TypographyKTypographyBody4
		>
	</label>
</template>

<script setup lang="ts">
	// const modelValue = defineModel<boolean>('modelValue', { required: true });
	const props = withDefaults(
		defineProps<{
			modelValue: boolean;
			isDisabled?: boolean;
			label?: string;
			labelColor?: string;
		}>(),
		{
			labelColor: 'var(--color_font_black_wite)'
		}
	);
</script>

<style scoped lang="scss">
	/* Hide the default radio button */
	.custom-radio__input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
	}

	/* Style the container */
	.custom-radio {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
		user-select: none;
	}

	/* The visible circle */
	.custom-radio__indicator {
		position: relative;
		display: flex;
		width: 20px;
		height: 20px;
		border: 2px solid var(--color_radiobutton_font);
		border-radius: 50%;
		transition: all 0.2s ease;
	}

	/* Dot inside when checked */
	.custom-radio__input:checked + .custom-radio__indicator::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 13.5px;
		height: 13.5px;
		border-radius: 50%;
		background-color: var(--color_radiobutton_font);
	}
</style>
