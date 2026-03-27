import { test, expect } from '@playwright/test'

const MOCK_SUMMARY =
  'E2E 검증용 모의 요약: 회의 일정과 준비 항목이 정리된 업무 메모입니다.'

test.describe('메모 AI 요약', () => {
  test('요약 생성 시 서버 응답이 화면에 표시된다', async ({ page }) => {
    await page.route('**/api/memo/summarize', async route => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      const postData = route.request().postDataJSON() as {
        title?: string
        content?: string
      }
      expect(postData.title).toBeTruthy()
      expect(postData.content).toBeTruthy()
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ summary: MOCK_SUMMARY }),
      })
    })

    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: '프로젝트 회의 준비' }).first()
    ).toBeVisible({ timeout: 15_000 })

    await page.getByRole('heading', { name: '프로젝트 회의 준비' }).first().click()
    await expect(
      page.getByRole('heading', { name: '프로젝트 회의 준비', level: 2 })
    ).toBeVisible()

    await page.getByRole('button', { name: '요약 생성' }).click()
    await expect(page.getByText(MOCK_SUMMARY)).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('button', { name: '요약 생성' })).toBeEnabled()
  })

  test('API 오류 시 사용자에게 메시지가 표시된다', async ({ page }) => {
    await page.route('**/api/memo/summarize', async route => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'GEMINI_API_KEY가 설정되지 않았습니다.',
        }),
      })
    })

    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: '프로젝트 회의 준비' }).first()
    ).toBeVisible({ timeout: 15_000 })

    await page.getByRole('heading', { name: '프로젝트 회의 준비' }).first().click()
    await page.getByRole('button', { name: '요약 생성' }).click()

    await expect(
      page.getByRole('alert').filter({
        hasText: 'GEMINI_API_KEY가 설정되지 않았습니다.',
      })
    ).toBeVisible({ timeout: 15_000 })
  })
})
