-- Memo 앱: TypeScript Memo 인터페이스와 동일한 필드 (DB는 스네이크 케이스)
CREATE TABLE IF NOT EXISTS public.memos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  category text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS memos_created_at_idx ON public.memos (created_at DESC);

CREATE OR REPLACE FUNCTION public.handle_memos_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS memos_updated_at ON public.memos;
CREATE TRIGGER memos_updated_at
  BEFORE UPDATE ON public.memos
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_memos_updated_at();

ALTER TABLE public.memos ENABLE ROW LEVEL SECURITY;

-- TO anon 제한: 새 API 키(publishable) JWT의 role이 다를 수 있어 역할 미지정 정책 사용
DROP POLICY IF EXISTS "memos_select_anon" ON public.memos;
DROP POLICY IF EXISTS "memos_insert_anon" ON public.memos;
DROP POLICY IF EXISTS "memos_update_anon" ON public.memos;
DROP POLICY IF EXISTS "memos_delete_anon" ON public.memos;
DROP POLICY IF EXISTS "memos_select_all" ON public.memos;
DROP POLICY IF EXISTS "memos_insert_all" ON public.memos;
DROP POLICY IF EXISTS "memos_update_all" ON public.memos;
DROP POLICY IF EXISTS "memos_delete_all" ON public.memos;

CREATE POLICY "memos_select_all" ON public.memos FOR SELECT USING (true);
CREATE POLICY "memos_insert_all" ON public.memos FOR INSERT WITH CHECK (true);
CREATE POLICY "memos_update_all" ON public.memos FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "memos_delete_all" ON public.memos FOR DELETE USING (true);
