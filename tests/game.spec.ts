import { expect, test } from '@playwright/test'

test('loads a playable Stockholm scene without a private token', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('STOCKHOLM DRIVE')).toBeVisible()
  await expect(page.getByText(/WASD/)).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => window.__game.getState().worldFeatures.roads.length),
    )
    .toBeGreaterThan(0)
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().vehiclePosition.y))
    .toBeGreaterThan(-2)
})

test('completes a delivery and persists a garage upgrade', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Jobs' }).click()
  await page.getByRole('button', { name: /accept delivery/i }).click()
  await page.evaluate(() => {
    window.__game.completeMissionStep()
    window.__game.completeMissionStep()
  })
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().money))
    .toBeGreaterThan(500)
  await page.evaluate(() => window.__game.getState().purchaseUpgrade('speed'))
  const level = await page.evaluate(
    () => window.__game.getState().upgrades.speed,
  )
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().upgrades.speed))
    .toBe(level)
})

test('leaves the car, enters a building, returns outside, and re-enters the car', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => window.__game.setMode('walking'))
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().mode))
    .toBe('walking')
  await page.evaluate(() => window.__game.enterInterior('shop'))
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().mode))
    .toBe('interior')
  await page.evaluate(() => window.__game.exitInterior())
  await page.evaluate(() => window.__game.setMode('driving'))
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().mode))
    .toBe('driving')
})

test('fast travels to an exploration destination', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Globe' }).click()
  await page.getByRole('button', { name: 'Travel to New York' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__game.getState().explorationOnly))
    .toBe(true)
})

test('keeps the mobile HUD readable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByText('STOCKHOLM DRIVE')).toBeVisible()
  await expect(page.getByTestId('minimap')).toBeVisible()
  await expect(page.getByTestId('hud')).toBeVisible()
})
