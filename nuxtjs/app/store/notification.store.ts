import { AlertsTypes } from '~/const/notification';
import { getUniqueIdSimple } from '~/helpers';
import type { TAlert } from '~~/shared/interfaces/notifications';

export const useNotificationStore = defineStore('notification', () => {
	const countGetErrorNotification = ref(0);
	const alerts = ref<TAlert[]>([]);
	const timeouts = ref<Record<string | number, NodeJS.Timeout>>({});
	const loading = ref<Record<string, any>>({
		deleteAllNotificationBtn: false,
		deleteNotification: {}
	});

	function $reset() {
		alerts.value = [];
	}

	// alerts

	const addNewAlert = (message: string, timeDead: number = 1000, type: AlertsTypes = AlertsTypes.FAILURE) => {
		const id = getUniqueIdSimple();
		alerts.value.push({ id: id, message, type });
		deleteAlert(id, timeDead);
	};

	const deleteAlert = (id: number, timeDead: number, isNeedClearAll?: boolean) => {
		timeouts.value[id] = setTimeout(() => {
			if (isNeedClearAll) {
				alerts.value = [];
				return;
			}
			alerts.value = alerts.value.filter((alert) => alert.id !== id);
		}, timeDead);
	};

	const cancelAutomaticAlertRemoval = (id: number) => {
		clearTimeout(timeouts.value[id]);
	};

	return {
		alerts,
		loading,
		countGetErrorNotification,
		$reset,
		addNewAlert,
		deleteAlert,
		cancelAutomaticAlertRemoval
	};
});
