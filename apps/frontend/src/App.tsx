import { Layout, Menu } from 'antd';
import { FileSearchOutlined, UploadOutlined } from '@ant-design/icons';
import { useMemo, useState } from 'react';
import TaskDetailPage from './pages/TaskDetailPage';
import TaskListPage from './pages/TaskListPage';
import UploadPage from './pages/UploadPage';
import styles from './App.module.less';

const { Header, Content, Sider } = Layout;

type ViewState = { page: 'upload' } | { page: 'list' } | { page: 'detail'; taskId: string };

const PAGE_TITLES: Record<ViewState['page'], string> = {
  upload: '素材上传',
  list: '质检任务',
  detail: '任务详情',
};

export default function App() {
  const [view, setView] = useState<ViewState>({ page: 'upload' });
  const selectedKeys = useMemo(() => [view.page === 'upload' ? 'upload' : 'tasks'], [view.page]);

  return (
    <Layout className={styles.layout}>
      <Sider width={232} theme="light" className={styles.sider}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>QA</div>
          <div className={styles.brandText}>
            <div className={styles.brandTitle}>QA Platform</div>
            <div className={styles.brandSubtitle}>多模态质检</div>
          </div>
        </div>
        <Menu
          mode="inline"
          className={styles.menu}
          selectedKeys={selectedKeys}
          items={[
            { key: 'upload', icon: <UploadOutlined />, label: '素材上传' },
            { key: 'tasks', icon: <FileSearchOutlined />, label: '质检任务' },
          ]}
          onClick={({ key }) => setView({ page: key === 'upload' ? 'upload' : 'list' })}
        />
        <div className={styles.siderFooter}>v0.1.0 · Internal</div>
      </Sider>
      <Layout>
        <Header className={styles.header}>
          <div className={styles.headerTitle}>{PAGE_TITLES[view.page]}</div>
          <div className={styles.headerMeta}>电商带货素材 · CV + 多模态质检</div>
        </Header>
        <Content className={styles.content}>
          {view.page === 'upload' && (
            <UploadPage onUploaded={(taskId) => setView({ page: 'detail', taskId })} />
          )}
          {view.page === 'list' && (
            <TaskListPage onOpenTask={(taskId) => setView({ page: 'detail', taskId })} />
          )}
          {view.page === 'detail' && (
            <TaskDetailPage taskId={view.taskId} onBack={() => setView({ page: 'list' })} />
          )}
        </Content>
      </Layout>
    </Layout>
  );
}
