import { Empty } from 'antd';
import type { InspectionFindingDTO } from '@qa-platform/shared';
import styles from './index.module.less';

const SOURCE_LABEL = {
  cv: 'CV',
  fornax: '多模态',
} as const;

export default function FindingList({ findings }: { findings: InspectionFindingDTO[] }) {
  if (!findings.length) {
    return (
      <div className={styles.empty}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无风险点" />
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {findings.map((finding) => (
        <li key={finding.id} className={styles.item}>
          <span className={styles.bar} aria-hidden />
          <div className={styles.body}>
            <div className={styles.head}>
              <span className={styles.title}>失败证据</span>
              <span className={styles.source}>
                {SOURCE_LABEL[finding.source] ?? finding.source}
              </span>
            </div>
            <div className={styles.message}>{finding.message}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
