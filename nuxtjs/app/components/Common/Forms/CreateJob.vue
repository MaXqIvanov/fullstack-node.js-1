<template>
	<div class="form form__creatae-job">
		<UiTextArea
			v-model="payload.urls"
			:error="error.urls"
			label="Введите список урлов для проверки, каждый с новой строки"
			@click="clearError('urls')"
			@blur="transformPayload"
		/>
		<UiButton
			:color="ButtonType.primary"
			:is-loading="isLoading"
			class="btn"
			label="Запустить проверку"
			@click="createCheckHandler"
		/>
	</div>
</template>

<script setup lang="ts">
	import { ButtonType } from '~~/shared/interfaces/ui';

	const props = withDefaults(
		defineProps<{
			isLoading?: boolean;
		}>(),
		{}
	);
	const emits = defineEmits(['createCheck']);
	const payload = ref({
		urls: ''
	});
	const error = ref({
		urls: { msg: '', status: false }
	});

	const clearError = (field: string) => {
		error.value = { ...error.value, [field]: { msg: '', status: false } };
	};

	const transformPayload = () => {
		payload.value.urls = payload.value.urls.replaceAll(' ', '\n');
	};

	const createCheckHandler = () => {
		if (!payload.value.urls) {
			error.value.urls = {
				msg: 'Поле обязательно для заполнения',
				status: true
			};
			return;
		}
		const transformPayload = { ...payload.value, urls: payload.value.urls?.split('\n') ?? [] };

		emits('createCheck', transformPayload, () => {
			payload.value.urls = '';
		});
	};
</script>

<style scoped lang="scss">
	.form {
		display: flex;
		flex-direction: column;
		gap: 10px;

		.btn {
			margin-left: auto;
		}
	}
</style>
