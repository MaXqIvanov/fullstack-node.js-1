export const useBaseStore = defineStore('base', () => {
	const theme = ref('light');
	const isLoading = ref(false);
	const breadCrumbs = computed<
		Record<string, { title: string; link: string | null; linkActive: boolean; afterLinkActive: string | boolean }>
	>(() => {
		return {};
	});

	function $reset() {
		
	}

	const initializationApp = () => {};

	return {
		initializationApp,
		$reset,
		theme,
		isLoading,
		breadCrumbs,
	};
});
