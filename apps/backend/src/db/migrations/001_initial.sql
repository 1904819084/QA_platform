CREATE TABLE IF NOT EXISTS inspection_tasks (
  id TEXT PRIMARY KEY,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  status TEXT NOT NULL CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  original_filename TEXT NOT NULL,
  original_path TEXT NOT NULL,
  thumbnail_path TEXT,
  duration_ms INTEGER,
  width INTEGER,
  height INTEGER,
  machine_result TEXT CHECK (machine_result IN ('passed', 'failed')),
  final_result TEXT CHECK (final_result IN ('passed', 'failed')),
  final_result_source TEXT NOT NULL DEFAULT 'machine' CHECK (final_result_source IN ('machine', 'manual')),
  cv_result_json JSONB,
  model_result_json JSONB,
  final_result_json JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS extracted_frames (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES inspection_tasks(id) ON DELETE CASCADE,
  frame_type TEXT NOT NULL CHECK (frame_type IN ('first', 'change', 'fallback')),
  timestamp_ms INTEGER NOT NULL,
  path TEXT NOT NULL,
  phash TEXT,
  ssim_group TEXT,
  cv_result_json JSONB,
  model_result_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inspection_findings (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES inspection_tasks(id) ON DELETE CASCADE,
  frame_id TEXT REFERENCES extracted_frames(id) ON DELETE SET NULL,
  source TEXT NOT NULL CHECK (source IN ('cv', 'fornax')),
  message TEXT NOT NULL,
  evidence_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS task_review_actions (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES inspection_tasks(id) ON DELETE CASCADE,
  from_result TEXT CHECK (from_result IN ('passed', 'failed')),
  to_result TEXT NOT NULL CHECK (to_result IN ('passed', 'failed')),
  reviewer_id TEXT,
  reviewer_name TEXT,
  cqc_annotation_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inspection_tasks_status ON inspection_tasks(status);
CREATE INDEX IF NOT EXISTS idx_inspection_tasks_final_result ON inspection_tasks(final_result);
CREATE INDEX IF NOT EXISTS idx_extracted_frames_task_id ON extracted_frames(task_id);
CREATE INDEX IF NOT EXISTS idx_inspection_findings_task_id ON inspection_findings(task_id);
CREATE INDEX IF NOT EXISTS idx_inspection_findings_frame_id ON inspection_findings(frame_id);
CREATE INDEX IF NOT EXISTS idx_task_review_actions_task_id ON task_review_actions(task_id);
