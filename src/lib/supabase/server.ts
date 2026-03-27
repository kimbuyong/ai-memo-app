import 'server-only'

import { createClient } from '@supabase/supabase-js'

/**
 * 서버 전용 Supabase 클라이언트.
 * 서비스 롤 키가 있으면 RLS 없이 서버 액션에서 사용하고,
 * 없으면 anon 키로 동작합니다(대시보드에서 RLS 정책 필요).
 */
export function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  // 빈 문자열("")은 ?? 로 걸러지지 않아 anon 폴백이 안 됨 → 서비스 롤 미입력 시 무효 키로 요청됨
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  const key = serviceKey || anonKey

  if (!url || !key) {
    throw new Error(
      'Supabase 환경 변수가 설정되지 않았습니다. NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY(또는 NEXT_PUBLIC_SUPABASE_ANON_KEY)를 .env.local에 설정하세요.'
    )
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
