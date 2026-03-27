'use server'

import { v4 as uuidv4 } from 'uuid'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { MemoRow, memoRowToMemo } from '@/lib/memoMappers'
import { sampleMemos } from '@/utils/seedData'
import { Memo, MemoFormData } from '@/types/memo'

export type MemoActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

function mapError(message: string): MemoActionResult<never> {
  return { ok: false, error: message }
}

export async function listMemosAction(): Promise<MemoActionResult<Memo[]>> {
  try {
    const supabase = createSupabaseServerClient()
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return mapError(error.message)
    }

    const rows = (data ?? []) as MemoRow[]
    return { ok: true, data: rows.map(memoRowToMemo) }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '메모 목록을 불러오지 못했습니다.'
    return mapError(msg)
  }
}

export async function ensureSeedMemosAction(): Promise<MemoActionResult<{ seeded: boolean }>> {
  try {
    const supabase = createSupabaseServerClient()
    const { count, error: countError } = await supabase
      .from('memos')
      .select('*', { count: 'exact', head: true })

    if (countError) {
      return mapError(countError.message)
    }

    if ((count ?? 0) > 0) {
      return { ok: true, data: { seeded: false } }
    }

    const rows = sampleMemos.map(m => ({
      id: m.id,
      title: m.title,
      content: m.content,
      category: m.category,
      tags: m.tags,
      created_at: m.createdAt,
      updated_at: m.updatedAt,
    }))

    const { error: insertError } = await supabase.from('memos').insert(rows)

    if (insertError) {
      return mapError(insertError.message)
    }

    return { ok: true, data: { seeded: true } }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '시드 데이터를 넣지 못했습니다.'
    return mapError(msg)
  }
}

export async function createMemoAction(
  formData: MemoFormData
): Promise<MemoActionResult<Memo>> {
  try {
    const supabase = createSupabaseServerClient()
    const now = new Date().toISOString()
    const newMemo: Memo = {
      id: uuidv4(),
      ...formData,
      createdAt: now,
      updatedAt: now,
    }

    const { error } = await supabase.from('memos').insert({
      id: newMemo.id,
      title: newMemo.title,
      content: newMemo.content,
      category: newMemo.category,
      tags: newMemo.tags,
      created_at: newMemo.createdAt,
      updated_at: newMemo.updatedAt,
    })

    if (error) {
      return mapError(error.message)
    }

    return { ok: true, data: newMemo }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '메모를 만들지 못했습니다.'
    return mapError(msg)
  }
}

export async function updateMemoAction(
  id: string,
  formData: MemoFormData
): Promise<MemoActionResult<Memo>> {
  try {
    const supabase = createSupabaseServerClient()

    const { data, error } = await supabase
      .from('memos')
      .update({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags,
      })
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      return mapError(error.message)
    }

    const row = data as MemoRow
    return { ok: true, data: memoRowToMemo(row) }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '메모를 수정하지 못했습니다.'
    return mapError(msg)
  }
}

export async function deleteMemoAction(id: string): Promise<MemoActionResult<void>> {
  try {
    const supabase = createSupabaseServerClient()
    const { error } = await supabase.from('memos').delete().eq('id', id)

    if (error) {
      return mapError(error.message)
    }

    return { ok: true, data: undefined }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '메모를 삭제하지 못했습니다.'
    return mapError(msg)
  }
}

export async function clearAllMemosAction(): Promise<MemoActionResult<void>> {
  try {
    const supabase = createSupabaseServerClient()
    const { error } = await supabase.from('memos').delete().neq('id', '00000000-0000-0000-0000-000000000000')

    if (error) {
      return mapError(error.message)
    }

    return { ok: true, data: undefined }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '메모를 모두 지우지 못했습니다.'
    return mapError(msg)
  }
}
