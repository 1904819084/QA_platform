import { Empty, Image } from 'antd';
import type { ExtractedFrameDTO, FrameType } from '@qa-platform/shared';
import { getFileUrl } from '../../api/files';
import styles from './index.module.less';

const FRAME_TYPE_LABEL: Record<FrameType, string> = {
  first: '首帧',
  change: '场景切换',
  fallback: '兜底帧',
};

export default function FrameGrid({ frames }: { frames: ExtractedFrameDTO[] }) {
  if (!frames.length) {
    return (
      <div className={styles.empty}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无关键帧" />
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {frames.map((frame) => (
        <div key={frame.id} className={styles.frame}>
          <div className={styles.imageWrap}>
            <Image src={getFileUrl(frame.path)} className={styles.image} />
            <span className={`${styles.badge} ${styles[`badge_${frame.frameType}`]}`}>
              {FRAME_TYPE_LABEL[frame.frameType]}
            </span>
          </div>
          <div className={styles.meta}>
            <span className={styles.timestamp}>{(frame.timestampMs / 1000).toFixed(1)}s</span>
            {frame.cvResult && <span className={styles.status}>已检测</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
