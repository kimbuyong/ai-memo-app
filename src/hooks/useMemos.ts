'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  clearAllMemosAction,
  createMemoAction,
  deleteMemoAction,
  ensureSeedMemosAction,
  listMemosAction,
  updateMemoAction,
} from '@/app/actions/memoActions'
import { Memo, MemoFormData } from '@/types/memo'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const seedResult = await ensureSeedMemosAction()
        if (!seedResult.ok) {
          console.error(seedResult.error)
          if (!cancelled) setLoadError(seedResult.error)
          return
        }
        const listResult = await listMemosAction()
        if (!listResult.ok) {
          console.error(listResult.error)
          if (!cancelled) setLoadError(listResult.error)
          return
        }
        if (!cancelled) {
          setMemos(listResult.data)
        }
      } catch (error) {
        console.error('Failed to load memos:', error)
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : '메모를 불러오지 못했습니다.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [])

  const createMemo = useCallback(async (formData: MemoFormData): Promise<Memo | null> => {
    const result = await createMemoAction(formData)
    if (!result.ok) {
      console.error(result.error)
      return null
    }
    setMemos(prev => [result.data, ...prev])
    return result.data
  }, [])

  const updateMemo = useCallback(async (id: string, formData: MemoFormData): Promise<boolean> => {
    const result = await updateMemoAction(id, formData)
    if (!result.ok) {
      console.error(result.error)
      return false
    }
    setMemos(prev => prev.map(memo => (memo.id === id ? result.data : memo)))
    return true
  }, [])

  const deleteMemo = useCallback(async (id: string): Promise<void> => {
    const result = await deleteMemoAction(id)
    if (!result.ok) {
      console.error(result.error)
      return
    }
    setMemos(prev => prev.filter(memo => memo.id !== id))
  }, [])

  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  const getMemoById = useCallback(
    (id: string): Memo | undefined => {
      return memos.find(memo => memo.id === id)
    },
    [memos]
  )

  const filteredMemos = useMemo(() => {
    let filtered = memos

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  const clearAllMemos = useCallback(async (): Promise<void> => {
    const result = await clearAllMemosAction()
    if (!result.ok) {
      console.error(result.error)
      return
    }
    setMemos([])
    setSearchQuery('')
    setSelectedCategory('all')
  }, [])

  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    memos: filteredMemos,
    allMemos: memos,
    loading,
    loadError,
    searchQuery,
    selectedCategory,
    stats,

    createMemo,
    updateMemo,
    deleteMemo,
    getMemoById,

    searchMemos,
    filterByCategory,

    clearAllMemos,
  }
}
