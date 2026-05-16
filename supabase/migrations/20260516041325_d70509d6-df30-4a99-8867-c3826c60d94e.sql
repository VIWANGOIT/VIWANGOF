
-- 1. Add attachment_url to questions for PDF/image uploads
ALTER TABLE public.questions ADD COLUMN IF NOT EXISTS attachment_url text;

-- 2. Results archive table: preserves every attempt's result even after the attempt row is deleted
CREATE TABLE IF NOT EXISTS public.results_archive (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid,
  exam_id uuid,
  exam_title text,
  student_id uuid,
  student_full_name text,
  student_reg_no text,
  score integer,
  total_marks integer,
  status text,
  violation_reason text,
  needs_grading boolean,
  question_order jsonb,
  started_at timestamptz,
  submitted_at timestamptz,
  archived_at timestamptz NOT NULL DEFAULT now(),
  archive_reason text
);

ALTER TABLE public.results_archive ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read results_archive" ON public.results_archive FOR SELECT USING (true);
CREATE POLICY "public write results_archive" ON public.results_archive FOR INSERT WITH CHECK (true);
CREATE POLICY "public update results_archive" ON public.results_archive FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public delete results_archive" ON public.results_archive FOR DELETE USING (true);

CREATE INDEX IF NOT EXISTS idx_results_archive_exam ON public.results_archive(exam_id);
CREATE INDEX IF NOT EXISTS idx_results_archive_reg ON public.results_archive(student_reg_no);

-- 3. Trigger function: copy attempt to results_archive on delete
CREATE OR REPLACE FUNCTION public.archive_deleted_attempt()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_title text;
  v_name text;
  v_reg text;
BEGIN
  SELECT title INTO v_title FROM public.exams WHERE id = OLD.exam_id;
  SELECT full_name, exam_number INTO v_name, v_reg FROM public.students WHERE id = OLD.student_id;

  INSERT INTO public.results_archive (
    attempt_id, exam_id, exam_title, student_id, student_full_name, student_reg_no,
    score, total_marks, status, violation_reason, needs_grading, question_order,
    started_at, submitted_at, archive_reason
  ) VALUES (
    OLD.id, OLD.exam_id, v_title, OLD.student_id, v_name, v_reg,
    OLD.score, OLD.total_marks, OLD.status, OLD.violation_reason, OLD.needs_grading,
    OLD.question_order, OLD.started_at, OLD.submitted_at, 'attempt_deleted'
  );
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_archive_deleted_attempt ON public.attempts;
CREATE TRIGGER trg_archive_deleted_attempt
  BEFORE DELETE ON public.attempts
  FOR EACH ROW EXECUTE FUNCTION public.archive_deleted_attempt();
