import { ArrowLeftOutlined, CheckOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons';
import { App, Button, Card, Image, Tabs } from 'antd';
import type { InspectionResult } from '@qa-platform/shared';
import FindingList from '../../components/FindingList';
import FrameGrid from '../../components/FrameGrid';
import TaskStatusTag from '../../components/TaskStatusTag';
import { getFileUrl } from '../../api/files';
import { useTaskDetail } from '../../hooks/useTaskDetail';
import { useTaskReview } from '../../hooks/useTaskReview';
import { formatDateTime, formatDuration } from '../../utils/format';
import styles from './index.module.less';

export default function TaskDetailPage({ taskId, onBack }: { taskId: string; onBack: () => void }) {
  const { message } = App.useApp();
  const detail = useTaskDetail(taskId);
  const review = useTaskReview(taskId);
  const task = detail.data?.task;

  async function handleReview(result: InspectionResult) {
    await review.runAsync({
      result,
      cqcAnnotation: {
        source: 'manual',
        result,
      },
    });
    message.success('审核结论已保存');
    detail.refresh();
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
          返回列表
        </Button>
        <Button icon={<ReloadOutlined />} onClick={detail.refresh} loading={detail.loading}>
          刷新
        </Button>
      </div>

      {task && (
        <>
          <Card className={styles.summaryCard}>
            <div className={styles.summaryHead}>
              <div className={styles.summaryMain}>
                <div className={styles.summaryLabel}>
                  {task.mediaType === 'image' ? '图片素材' : '视频素材'}
                </div>
                <div className={styles.summaryName} title={task.originalFilename}>
                  {task.originalFilename}
                </div>
                <div className={styles.summaryTags}>
                  <TaskStatusTag status={task.status} />
                  <span className={styles.resultTag}>
                    {task.finalResult
                      ? task.finalResult === 'passed'
                        ? '最终通过'
                        : '最终失败'
                      : '暂无结果'}
                  </span>
                  <span className={styles.resultSource}>
                    {task.finalResultSource === 'manual' ? '人工修改' : '机器结果'}
                  </span>
                </div>
              </div>
              <div className={styles.summaryMeta}>
                <MetaItem label="时长" value={formatDuration(task.durationMs)} />
                <MetaItem
                  label="尺寸"
                  value={task.width && task.height ? `${task.width}×${task.height}` : '-'}
                />
                <MetaItem label="创建时间" value={formatDateTime(task.createdAt)} />
                <MetaItem label="任务 ID" value={task.id} mono />
              </div>
            </div>
          </Card>

          <div className={styles.contentRow}>
            <Card
              className={styles.previewCard}
              title={<span className={styles.cardTitle}>素材预览</span>}
            >
              <div className={styles.preview}>
                {task.mediaType === 'image' ? (
                  <Image src={getFileUrl(task.originalPath)} className={styles.previewImage} />
                ) : (
                  <video
                    src={getFileUrl(task.originalPath)}
                    className={styles.video}
                    controls
                    playsInline
                    preload="metadata"
                  />
                )}
              </div>
            </Card>

            <Card
              className={styles.actionCard}
              title={<span className={styles.cardTitle}>审核操作</span>}
            >
              <div className={styles.actions}>
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={review.loading}
                  onClick={() => handleReview('passed')}
                  block
                >
                  设为通过
                </Button>
                <Button
                  danger
                  icon={<CloseOutlined />}
                  loading={review.loading}
                  onClick={() => handleReview('failed')}
                  block
                >
                  设为失败
                </Button>
              </div>
              <div className={styles.actionTip}>审核结论将写入任务的最终结果，并触发下游链路。</div>
            </Card>
          </div>

          <Card
            className={styles.resultCard}
            title={<span className={styles.cardTitle}>质检结果</span>}
          >
            <Tabs
              items={[
                {
                  key: 'frames',
                  label: `关键帧 (${detail.data?.frames.length ?? 0})`,
                  children: <FrameGrid frames={detail.data?.frames ?? []} />,
                },
                {
                  key: 'findings',
                  label: `风险点 (${detail.data?.findings.length ?? 0})`,
                  children: <FindingList findings={detail.data?.findings ?? []} />,
                },
                {
                  key: 'json',
                  label: '原始结果',
                  children: (
                    <pre className={styles.json}>
                      {JSON.stringify(
                        task.finalResultJson ?? task.cvResult ?? task.modelResult ?? {},
                        null,
                        2,
                      )}
                    </pre>
                  ),
                },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
}

function MetaItem({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className={styles.metaItem}>
      <span className={styles.metaLabel}>{label}</span>
      <span className={`${styles.metaValue} ${mono ? styles.mono : ''}`}>{value}</span>
    </div>
  );
}
