import { TaskStatus, type IJob, type IJobsCreatePayload } from '~~/shared/interfaces/jobs';

export const useJobsStore = defineStore('jobs', () => {
	const jobsList = ref<IJob[]>([]);
	const currentActiveJob = ref<null | IJob>(null);
	const loading = reactive({
		createJob: false,
		getJobById: {} as Record<string, boolean>,
		cancelJobById: {} as Record<string, boolean>
	});
	let intervalId: ReturnType<typeof setInterval> | null = null;
	const abortControllers: Record<string, AbortController> = {};
	const requestToken = reactive({
		getJobById: ''
	});

	function $reset() {
		jobsList.value = [];
	}

	const abortRequest = (key: string) => {
		if (abortControllers[key]) {
			abortControllers[key].abort();
		}
		abortControllers[key] = new AbortController();
		return abortControllers[key].signal;
	};

	const cancelledJob = async (payload: { id: string }) => {
		const { data, status } = await useCustomFetch<IJob>(
			`/api/jobs/${payload.id}`,
			{
				method: 'delete'
			},
			{
				setLoading: (load) => {
					loading.cancelJobById[payload.id] = load;
				}
			}
		);

		if (status.value === 'success') {
			setActiveJob(null);
			getJobById({ id: payload.id });
		}
	};
	const getJobById = async (payload: { id: string }, isNeedShowLoad = true) => {
		const token = `${Date.now()}-${Math.random()}`;

		if (isNeedShowLoad) {
			requestToken.getJobById = token;
			loading.getJobById = { [payload.id]: true };
		}
		const signal = abortRequest('getJobById');

		const { data, status } = await useCustomFetch<IJob>(
			`/api/jobs/${payload.id}`,
			{
				method: 'get',
				signal: signal
			},
			{
				setLoading: (load) => {
					if (!isNeedShowLoad) return;

					if (!load) {
						if (requestToken.getJobById === token) {
							loading.getJobById[payload.id] = false;
						}
					}
				}
			}
		);

		if (status.value === 'success' && data.value) {
			const index = jobsList.value.findIndex((j) => j.id === payload.id);
			if (index >= 0) {
				jobsList.value[index] = data.value;
			}
		}

		return { data: data.value, status: status.value };
	};

	const createJob = async (payload: IJobsCreatePayload) => {
		const { data, status } = await useCustomFetch<IJob>(
			'/api/jobs',
			{
				method: 'post',
				body: payload
			},
			{
				setLoading: (load) => {
					loading.createJob = load;
				}
			}
		);

		if (status.value === 'success' && data.value) {
			jobsList.value.unshift(data.value);
			setActiveJob(jobsList.value[0]!);
		}

		return { data: data.value, status: status.value };
	};

	const getJobs = async (payload?: { status?: TaskStatus[] }) => {
		const { data, status } = await useCustomFetch<IJob[]>(
			'/api/jobs',
			{
				method: 'get',
				query: payload
			},
			{
				setLoading: (load) => {
					loading.createJob = load;
				}
			}
		);

		if (status.value === 'success' && data.value) {
			jobsList.value = data.value;
		}

		return { data: data.value, status: status.value };
	};

	const setActiveJob = (job: IJob | null) => {
		stopPolling();

		currentActiveJob.value = job;

		if (job === null) {
			return;
		}

		getJobById({ id: job.id });

		if (job.status === TaskStatus.InProgress || job.status === TaskStatus.Pending) {
			intervalId = setInterval(() => {
				if (job?.id) {
					getJobById({ id: job.id }, false);
				}
			}, 3000);
		}
	};

	const stopPolling = () => {
		if (intervalId) {
			clearInterval(intervalId);
			intervalId = null;
		}
	};

	return {
		loading,
		jobsList,
		currentActiveJob,
		$reset,
		createJob,
		getJobs,
		getJobById,
		setActiveJob,
		stopPolling,
		cancelledJob
	};
});
