import { ReloadOutlined } from '@ant-design/icons';
import { Button, Card, Segmented, Select, Space, Table, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type {
  InspectionResult,
  InspectionTaskDTO,
  MediaType,
  TaskStatus,
} from '@qa-platform/shared';
import { useMemo, useState } from 'react';
import TaskStatusTag from '../../components/TaskStatusTag';
import { useTaskList } from '../../hooks/useTaskList';
import { formatDateTime } from '../../utils/format';
import styles from './index.module.less';

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: 'queued', label: '排队中' },
  { value: 'processing', label: '处理中' },
  { value: 'completed', label: '已完成' },
  { value: 'failed', label: '系统失败' },
];

const RESULT_OPTIONS: Array<{ value: InspectionResult; label: string }> = [
  { value: 'passed', label: '通过' },
  { value: 'failed', label: '失败' },
];

const EMPTY_TASKS: InspectionTaskDTO[] = [];

export default function TaskListPage({ onOpenTask }: { onOpenTask: (taskId: string) => void }) {
  const [status, setStatus] = useState<TaskStatus | undefined>();
  const [finalResult, setFinalResult] = useState<InspectionResult | undefined>();
  const [mediaType, setMediaType] = useState<MediaType | 'all'>('all');
  const taskList = useTaskList({
    status,
    finalResult,
    mediaType: mediaType === 'all' ? undefined : mediaType,
  });

  const items = taskList.data?.items ?? EMPTY_TASKS;

  const stats = useMemo(() => {
    const total = items.length;
    const processing = items.filter(
      (t) => t.status === 'processing' || t.status === 'queued',
    ).length;
    const passed = items.filter((t) => t.finalResult === 'passed').length;
    const failed = items.filter((t) => t.finalResult === 'failed').length;
    return { total, processing, passed, failed };
  }, [items]);

  const columns: ColumnsType<InspectionTaskDTO> = [
    {
      title: '文件',
      dataIndex: 'originalFilename',
      ellipsis: true,
      render: (value: string, record) => (
        <div className={styles.fileCell}>
          <span className={styles.fileBadge}>{record.mediaType === 'image' ? 'IMG' : 'VID'}</span>
          <Tooltip title={value} placement="topLeft">
            <span className={styles.fileName}>{value}</span>
          </Tooltip>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 130,
      render: (value: TaskStatus) => <TaskStatusTag status={value} />,
    },
    {
      title: '结果',
      dataIndex: 'finalResult',
      width: 110,
      render: (value?: InspectionResult) =>
        value ? <span className={styles.muted}>{value === 'passed' ? '通过' : '失败'}</span> : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (value: string) => <span className={styles.muted}>{formatDateTime(value)}</span>,
    },
    {
      title: '',
      width: 80,
      align: 'right',
      render: (_, record) => (
        <Button type="link" size="small" onClick={() => onOpenTask(record.id)}>
          查看
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.statRow}>
        <StatCard label="总任务" value={stats.total} />
        <StatCard label="进行中" value={stats.processing} accent="info" />
        <StatCard label="通过" value={stats.passed} />
        <StatCard label="失败" value={stats.failed} accent="danger" />
      </div>

      <Card
        className={styles.tableCard}
        title={<span className={styles.cardTitle}>任务列表</span>}
        extra={
          <Button icon={<ReloadOutlined />} onClick={taskList.refresh} loading={taskList.loading}>
            刷新
          </Button>
        }
      >
        <Space className={styles.filters} wrap>
          <Segmented
            value={mediaType}
            onChange={(value) => setMediaType(value as MediaType | 'all')}
            options={[
              { value: 'all', label: '全部' },
              { value: 'image', label: '图片' },
              { value: 'video', label: '视频' },
            ]}
          />
          <Select
            allowClear
            placeholder="状态筛选"
            style={{ width: 160 }}
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
          />
          <Select
            allowClear
            placeholder="风险筛选"
            style={{ width: 160 }}
            value={finalResult}
            onChange={setFinalResult}
            options={RESULT_OPTIONS}
          />
        </Space>
        <Table
          rowKey="id"
          loading={taskList.loading}
          columns={columns}
          dataSource={items}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          rowClassName={styles.row}
          onRow={(record) => ({ onClick: () => onOpenTask(record.id) })}
        />
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: 'info' | 'danger' | 'warning';
}) {
  return (
    <div className={`${styles.stat} ${accent ? styles[`stat_${accent}`] : ''}`}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
    </div>
  );
}
