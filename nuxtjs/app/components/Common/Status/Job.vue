<template>
	<TypographyKTypographyBody3
		class="item-status"
		font-type="semi-bold"
		:class="{
			'--error': status === TaskStatus.Failed || status === TaskStatus.Cancelled,
			'--completed': status === TaskStatus.Completed
		}"
		>{{ status }}</TypographyKTypographyBody3
	>
</template>

<script setup lang="ts">
	import { TaskStatus } from '~~/shared/interfaces/jobs';

	const props = withDefaults(
		defineProps<{
			status: TaskStatus;
		}>(),
		{}
	);
</script>

<style scoped lang="scss">
	.item-status {
		width: fit-content;
		padding: 5px;
		border-radius: 8px;
		background-color: var(--color-primary);
		color: var(--white);
		height: fit-content;

		&.--error {
			background-color: var(--red-primary);
		}
		&.--completed {
			background-color: var(--green-primary);
		}
	}
</style>
