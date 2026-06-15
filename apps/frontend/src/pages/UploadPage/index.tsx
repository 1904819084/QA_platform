import { CloudUploadOutlined, ThunderboltOutlined, SafetyOutlined } from '@ant-design/icons';
import { App, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { useUploadTask } from '../../hooks/useUploadTask';
import styles from './index.module.less';

const HIGHLIGHTS = [
  {
    icon: <ThunderboltOutlined />,
    title: '自动抽帧',
    desc: '首帧 / 场景切换 / 兜底帧三档抽取，自动去重',
  },
  {
    icon: <SafetyOutlined />,
    title: 'CV 预检',
    desc: '模糊、曝光、多手、异瞳、漂浮商品阻断式检测',
  },
  {
    icon: <CloudUploadOutlined />,
    title: '多模态联检',
    desc: 'Fornax 大模型 + 规则收敛，输出最终风险等级',
  },
];

export default function UploadPage({ onUploaded }: { onUploaded: (taskId: string) => void }) {
  const { message } = App.useApp();
  const uploadTask = useUploadTask();

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    showUploadList: false,
    accept: 'image/*,video/*',
    customRequest: async ({ file, onError, onSuccess }) => {
      try {
        const response = await uploadTask.runAsync(file as File);
        message.success('上传成功，已进入质检队列');
        onSuccess?.(response);
        onUploaded(response.task.id);
      } catch (error) {
        message.error(error instanceof Error ? error.message : '上传失败');
        onError?.(error as Error);
      }
    },
  };

  return (
    <div className={styles.page}>
      <div className={styles.dropZone}>
        <Upload.Dragger {...uploadProps} disabled={uploadTask.loading} className={styles.dragger}>
          <div className={styles.iconWrap}>
            <CloudUploadOutlined />
          </div>
          <div className={styles.title}>点击或拖拽素材至此处</div>
          <div className={styles.subtitle}>
            支持电商带货短视频与图文素材 · 单文件 ≤ 500MB · MP4 / MOV / JPG / PNG
          </div>
          <div className={styles.hint}>上传后将自动入队，质检全程可在「质检任务」中查看进度</div>
        </Upload.Dragger>
      </div>

      <div className={styles.highlights}>
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className={styles.highlight}>
            <span className={styles.highlightIcon}>{item.icon}</span>
            <div>
              <div className={styles.highlightTitle}>{item.title}</div>
              <div className={styles.highlightDesc}>{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
