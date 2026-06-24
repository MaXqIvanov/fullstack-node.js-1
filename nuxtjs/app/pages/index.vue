<template>
	<section class="general">
		<CommonFormsCreateJob
			@create-check="CreateJobHandler"
			:isLoading="loadingJob.createJob"
		/>
		<CommonListJobsList
			:jobList="jobList"
			class="job-list"
		/>
	</section>
</template>

<script setup lang="ts">
	import { useJobsStore } from '~/store/jobs.store';

	const jobStore = useJobsStore();
	const loadingJob = storeToRefs(jobStore).loading;
	const jobList = storeToRefs(jobStore).jobsList;

	const CreateJobHandler = async (payload: { urls: string[] }, callBackSuccess: null | CallableFunction = null) => {
		const response = await jobStore.createJob(payload);

		if (response.status === 'success' && callBackSuccess) {
			callBackSuccess();
		}
	};

	const getJobList = async () => {
		const response = await jobStore.getJobs();
	};

	getJobList();
</script>

<style scoped lang="scss">
	.general {
		.job-list {
			margin-top: 2rem;
		}
	}
</style>
