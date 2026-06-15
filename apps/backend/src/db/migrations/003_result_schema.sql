ALTER TABLE inspection_tasks
  DROP CONSTRAINT IF EXISTS inspection_tasks_media_type_check,
  DROP CONSTRAINT IF EXISTS inspection_tasks_status_check,
  DROP CONSTRAINT IF EXISTS inspection_tasks_risk_level_check,
  DROP CONSTRAINT IF EXISTS inspection_tasks_machine_result_check,
  DROP CONSTRAINT IF EXISTS inspection_tasks_final_result_check,
  DROP CONSTRAINT IF EXISTS inspection_tasks_final_result_source_check;

ALTER TABLE inspection_tasks
  ADD COLUMN IF NOT EXISTS machine_result TEXT,
  ADD COLUMN IF NOT EXISTS final_result TEXT,
  ADD COLUMN IF NOT EXISTS final_result_source TEXT NOT NULL DEFAULT 'machine';

UPDATE inspection_tasks
SET status = CASE
  WHEN status IN ('queued', 'pending') THEN 'queued'
  WHEN status IN ('processing', 'model_checking') THEN 'processing'
  WHEN status IN ('passed', 'rejected', 'manual_review', 'cv_failed') THEN 'completed'
  WHEN status = 'failed' THEN 'failed'
  ELSE 'failed'
END;

UPDATE inspection_tasks
SET machine_result = CASE
  WHEN machine_result IN ('passed', 'failed') THEN machine_result
  WHEN status = 'completed' AND final_result_json ->> 'status' IN ('passed', 'rejected', 'manual_review', 'cv_failed')
    THEN CASE WHEN final_result_json ->> 'status' = 'passed' THEN 'passed' ELSE 'failed' END
  WHEN status = 'completed' AND cv_result_json IS NOT NULL AND model_result_json IS NULL THEN 'failed'
  ELSE machine_result
END;

UPDATE inspection_tasks
SET final_result = COALESCE(final_result, machine_result),
    final_result_source = COALESCE(final_result_source, 'machine');

ALTER TABLE inspection_tasks
  DROP COLUMN IF EXISTS risk_level;

ALTER TABLE inspection_tasks
  ADD CONSTRAINT inspection_tasks_media_type_check CHECK (media_type IN ('image', 'video')),
  ADD CONSTRAINT inspection_tasks_status_check CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  ADD CONSTRAINT inspection_tasks_machine_result_check CHECK (machine_result IN ('passed', 'failed')),
  ADD CONSTRAINT inspection_tasks_final_result_check CHECK (final_result IN ('passed', 'failed')),
  ADD CONSTRAINT inspection_tasks_final_result_source_check CHECK (final_result_source IN ('machine', 'manual'));

ALTER TABLE extracted_frames
  DROP COLUMN IF EXISTS cv_status,
  DROP COLUMN IF EXISTS model_status;

ALTER TABLE inspection_findings
  DROP CONSTRAINT IF EXISTS inspection_findings_source_check,
  DROP CONSTRAINT IF EXISTS inspection_findings_severity_check,
  DROP COLUMN IF EXISTS type,
  DROP COLUMN IF EXISTS severity,
  DROP COLUMN IF EXISTS confidence;

ALTER TABLE inspection_findings
  ADD CONSTRAINT inspection_findings_source_check CHECK (source IN ('cv', 'fornax'));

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

CREATE INDEX IF NOT EXISTS idx_inspection_tasks_final_result ON inspection_tasks(final_result);
CREATE INDEX IF NOT EXISTS idx_inspection_findings_frame_id ON inspection_findings(frame_id);
CREATE INDEX IF NOT EXISTS idx_task_review_actions_task_id ON task_review_actions(task_id);
