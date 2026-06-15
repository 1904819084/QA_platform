import type { TaskStatus } from '@qa-platform/shared';
import styles from './index.module.less';

type Tone = 'neutral' | 'info' | 'processing' | 'success' | 'warning' | 'danger';

const STATUS_META: Record<TaskStatus, { tone: Tone; label: string }> = {
  queued: { tone: 'info', label: '排队中' },
  processing: { tone: 'processing', label: '处理中' },
  completed: { tone: 'success', label: '已完成' },
  failed: { tone: 'danger', label: '系统失败' },
};

export default function TaskStatusTag({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className={`${styles.tag} ${styles[meta.tone]}`}>
      <span className={`${styles.dot} ${meta.tone === 'processing' ? styles.pulse : ''}`} />
      {meta.label}
    </span>
  );
}
