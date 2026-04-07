import { test, expect } from '@playwright/test'

test.describe('VoIP Sentinel E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  test('homepage loads correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/VoIP Sentinel/)
    await expect(page.locator('h1')).toContainText('VoIP Sentinel')
  })

  test('upload form is visible', async ({ page }) => {
    await expect(page.getByText('Upload PCAP File')).toBeVisible()
    await expect(page.getByRole('button', { name: /Upload/i })).toBeVisible()
  })

  test('can select a file', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]')
    await expect(fileInput).toBeVisible()
  })
})

test.describe('API Endpoint Tests', () => {
  test('API health check', async ({ request }) => {
    const response = await request.get('http://localhost:8000/')
    expect(response.ok()).toBeTruthy()
  })

  test('investigation link generation', async ({ request }) => {
    const response = await request.post('http://localhost:8000/api/investigation/generate-link')
    expect(response.ok()).toBeTruthy()
    const data = await response.json()
    expect(data.url).toBeDefined()
  })
})