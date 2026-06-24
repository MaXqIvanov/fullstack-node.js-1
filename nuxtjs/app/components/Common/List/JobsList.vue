<template>
	<div class="job-list">
		<div
			class="job-item"
			:class="{ '--acitve': currentJob?.id === job?.id }"
			v-for="job in jobList"
			:key="job.id"
		>
			<TypographyKTypographyBody1 font-weight="semi-bold">Краткая информация о задании</TypographyKTypographyBody1>
			<TypographyKTypographyBody3 class="item-id">
				id -
				<span>
					{{ job.id }}
				</span>
			</TypographyKTypographyBody3>
			<TypographyKTypographyBody3 class="item-date">
				дата создания
				<span> {{ getDateInLocaleString(job.createdAt) }}</span>
			</TypographyKTypographyBody3>
			<CommonStatusJob
				:status="job.status"
				class="item-status"
			/>
			<div class="block-stats">
				<TypographyKTypographyBody3
					class="title"
					font-type="semi-bold"
					>Статистика:</TypographyKTypographyBody3
				>
				<TypographyKTypographyBody3 class="stats --total">
					всего - {{ job.totalUrls }} / {{ job.processedCount }}
				</TypographyKTypographyBody3>
				<TypographyKTypographyBody3 class="stats --completed">
					успешных - {{ job.successCount }}
				</TypographyKTypographyBody3>
				<TypographyKTypographyBody3 class="stats --failure">
					не успешных - {{ job.errorCount }}
				</TypographyKTypographyBody3>
			</div>

			<UiButton
				v-if="job.status === TaskStatus.InProgress || job.status === TaskStatus.Pending"
				label="Отменить задание"
				:size="ButtonSizeType.medium"
				:color="ButtonType.delete"
				class="btn-cancel"
				:is-loading="loading.cancelJobById?.[job.id]"
				@click="btnCancelJob(job)"
			/>

			<UiButton
				v-if="currentJob?.id !== job?.id"
				label="Подробнее"
				class="btn-expand"
				:size="ButtonSizeType.medium"
				:color="ButtonType.primary"
				@click="setActiveJob(job)"
			/>
			<div
				v-else
				class="block-urls"
			>
				<TypographyKTypographyBody2
					font-type="bold"
					class="title"
					>Список урлов:</TypographyKTypographyBody2
				>
				<div class="list-urls">
					<div
						class="url"
						v-for="url in job.urls"
					>
						{{ url.url }}
						<div
							class="status"
							:class="{
								'--success': url.httpStatus <= 299,
								'--warn': url.httpStatus > 300 && url.httpStatus < 399,
								'--error': url.httpStatus >= 400,
								'--not-valid': url.httpStatus === null
							}"
						>
							<div v-if="!url?.completedAt">
								<UiLoader
									class="status-loader"
									color="var(--color-primary)"
									:circle-width="3"
									:radius="10"
								/>
							</div>
							<div v-else>
								{{ url.httpStatus || 'не валидный урл' }}
							</div>
						</div>
					</div>
				</div>
			</div>
			<UiLoader
				v-if="loading.getJobById?.[job.id]"
				:circle-width="3"
				:radius="16"
				class="loader"
				color="var(--color-primary)"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { getDateInLocaleString } from '~/helpers/date';
	import { useJobsStore } from '~/store/jobs.store';
	import { TaskStatus, type IJob } from '~~/shared/interfaces/jobs';
	import { ButtonSizeType, ButtonType } from '~~/shared/interfaces/ui';

	const props = withDefaults(
		defineProps<{
			jobList: IJob[];
		}>(),
		{}
	);

	const jobStore = useJobsStore();
	const currentJob = storeToRefs(jobStore).currentActiveJob;
	const loading = storeToRefs(jobStore).loading;

	const btnCancelJob = (job: IJob) => {
		jobStore.cancelledJob({ id: job.id });
	};

	const setActiveJob = (job: IJob) => {
		jobStore.setActiveJob(job);
	};
</script>

<style scoped lang="scss">
	.job-list {
		display: flex;
		flex-direction: column;
		gap: 10px;

		.stats {
			&.--total {
				color: var(--color-primary);
			}
			&.--completed {
				color: var(--green-primary);
			}
			&.--failure {
				color: var(--red-primary);
			}
		}

		.job-item {
			position: relative;
			display: flex;
			flex-direction: column;
			background-color: var(--white);
			color: var(--black);
			border-radius: 8px;
			padding: 12px;
			width: 100%;
			gap: 8px;
			cursor: pointer;
			.list-urls {
				.url {
					display: flex;
					gap: 10px;

					.status {
						margin-left: auto;

						&.--success {
							color: var(--green-primary);
						}

						&.--warn {
							color: var(--yellow-primary);
						}

						&.--error {
							color: var(--red-primary);
						}

						&.--not-valid {
							color: var(--red-primary);
						}
					}
				}
			}

			.loader {
				position: absolute;
				top: 50%;
				left: 50%;
			}

			.block-urls {
				min-height: 30px;

				.title {
					margin-bottom: 5px;
				}
			}

			.btn-cancel {
				margin-left: auto;
				z-index: 100;
			}
			.btn-expand {
				margin-left: auto;
				z-index: 100;
			}

			.item-date {
				font-weight: 600;
				span {
					font-weight: 400;
				}
			}
			.item-id {
				font-weight: 600;
				span {
					font-weight: 400;
				}
			}
			.item-status {
				position: absolute;
				top: 5px;
				right: 5px;
			}

			.block-stats {
				display: flex;
				flex-direction: column;
				justify-content: flex-end;
			}

			&.--acitve {
				&::after {
					position: absolute;
					top: -5px;
					left: -5px;
					width: calc(100% + 0px);
					height: calc(100% + 0px);
					content: '';
					border: 5px solid var(--color-primary);
					border-radius: 12px;
				}
			}

			&:hover {
				&::after {
					position: absolute;
					top: -5px;
					left: -5px;
					width: calc(100% + 0px);
					height: calc(100% + 0px);
					content: '';
					border: 5px solid var(--color-primary);
					border-radius: 12px;
				}
			}
		}
	}
</style>
