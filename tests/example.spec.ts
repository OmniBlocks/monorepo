import { test, expect, Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8601/';

test.use({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

async function waitForPageReady(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});

  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const visibleImages = Array.from(document.images).filter((img) => {
      const style = window.getComputedStyle(img);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });

    await Promise.all(
      visibleImages.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              const timer = setTimeout(resolve, 5000);
              const done = () => {
                clearTimeout(timer);
                resolve();
              };
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
            })
      )
    );

    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
  });

  // Allow CSS transitions and React/Blockly layout effects to settle
  await page.waitForTimeout(250);
}

async function takeStableScreenshot(page: Page, path: string) {
  await waitForPageReady(page);
  await page.screenshot({
    path,
    animations: 'disabled',
    caret: 'hide',
  });
}

test('OmniBlocks Test', async ({ page }) => {
  test.setTimeout(120_000);

  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // 1. Navigate to landing page and wait until UI actually mounts
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  const seeInsideBtn = page.getByRole('button', { name: 'See inside' });
  await expect(seeInsideBtn).toBeVisible({ timeout: 30_000 });
  await takeStableScreenshot(page, 'screenshots/01-landing-page.png');

  // 2. Open the editor and wait for editor tabs to appear
  await seeInsideBtn.click();
  const costumesTab = page.getByRole('tab', { name: 'Costumes' });
  await expect(costumesTab).toBeVisible({ timeout: 30_000 });
  await takeStableScreenshot(page, 'screenshots/02-after-see-inside.png');

  // 3. Asset Tabs Navigation
  await costumesTab.click();
  await expect(costumesTab).toHaveAttribute('aria-selected', 'true');
  await takeStableScreenshot(page, 'screenshots/03-tab-costumes.png');

  const soundsTab = page.getByRole('tab', { name: 'Sounds' });
  await soundsTab.click();
  await expect(soundsTab).toHaveAttribute('aria-selected', 'true');
  await takeStableScreenshot(page, 'screenshots/04-tab-sounds.png');

  const songsTab = page.getByRole('tab', { name: 'Songs' });
  await songsTab.click();
  await expect(songsTab).toHaveAttribute('aria-selected', 'true');
  await takeStableScreenshot(page, 'screenshots/05-tab-songs.png');

  // 4. Variable Manager & Full Stage Toggles
  const variableManagerTab = page.locator('#react-tabs-sa-variable-manager');
  await expect(variableManagerTab).toBeVisible();
  await variableManagerTab.click();
  await takeStableScreenshot(page, 'screenshots/06-variable-manager.png');

  const fullStageBtn = page.getByRole('button', { name: 'Switch to full stage' }).nth(1);
  await fullStageBtn.click();
  const exitFullScreenBtn = page.getByRole('button', { name: 'Exit full screen mode' });
  await expect(exitFullScreenBtn).toBeVisible();
  await takeStableScreenshot(page, 'screenshots/07-full-stage-mode.png');

  await exitFullScreenBtn.click();
  await expect(fullStageBtn).toBeVisible();
  await takeStableScreenshot(page, 'screenshots/08-exit-full-screen.png');

  // 5. Change Project Title
  const titleInput = page.getByRole('textbox', { name: 'Project title here' });
  await expect(titleInput).toBeVisible();
  await titleInput.fill('Change Title');
  await expect(titleInput).toHaveValue('Change Title');
  await takeStableScreenshot(page, 'screenshots/09-title-typed.png');

  await titleInput.press('Enter');
  await titleInput.evaluate((el) => (el as HTMLElement).blur()).catch(() => {});
  await takeStableScreenshot(page, 'screenshots/10-title-submitted.png');

  // 6. Record Modal Operations (Skipping intermediate format selections)
  await page.getByText('Record').click();
  const cancelBtn = page.getByRole('button', { name: 'Cancel' });
  await expect(cancelBtn).toBeVisible();
  await takeStableScreenshot(page, 'screenshots/11-record-modal-opened.png');

  await page.getByLabel('Format').selectOption('ogg');
  await cancelBtn.click();
  await expect(cancelBtn).toBeHidden();
  await takeStableScreenshot(page, 'screenshots/12-record-modal-cancelled.png');

  // 7. Start Recording Execution
  await page.locator('.sa-record-icon').click();
  const startBtn = page.getByRole('button', { name: 'Start' });
  await expect(startBtn).toBeVisible();
  await takeStableScreenshot(page, 'screenshots/13-record-icon-clicked.png');

  await startBtn.click();
  await expect(startBtn).toBeHidden();
  await takeStableScreenshot(page, 'screenshots/14-recording-started.png');

  const codeTabImg = page.locator('#react-tabs-0 > img');
  await codeTabImg.click();
  await expect(page.locator('#react-tabs-0')).toHaveAttribute('aria-selected', 'true');
  await takeStableScreenshot(page, 'screenshots/15-tab-0-image-clicked.png');

  // 8. Settings & Extension Addition Flows
  await page.getByText('Settings', { exact: true }).click();
  const addExtensionBtn = page.getByRole('button', { name: 'Add Extension' });
  await expect(addExtensionBtn).toBeVisible();
  await takeStableScreenshot(page, 'screenshots/16-settings-clicked.png');

  await addExtensionBtn.click();
  const omniblocksFilterBtn = page.getByRole('button', { name: 'OmniBlocks' });
  await expect(omniblocksFilterBtn).toBeVisible();
  await takeStableScreenshot(page, 'screenshots/17-add-extension-clicked.png');

  await omniblocksFilterBtn.click();
  await takeStableScreenshot(page, 'screenshots/18-omniblocks-added.png');

  const turbowarpFilterBtn = page.getByRole('button', { name: 'TurboWarp' });
  await turbowarpFilterBtn.click();
  await takeStableScreenshot(page, 'screenshots/19-turbowarp-added.png');

  const backBtn = page.getByRole('button', { name: 'Back' });
  await backBtn.click();
  await expect(backBtn).toBeHidden();
  await takeStableScreenshot(page, 'screenshots/20-returned-from-extensions.png');

  // 9. Download Trigger Execution
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('img', { name: 'Go' }).dblclick();

  const download = await downloadPromise;
  await takeStableScreenshot(page, 'screenshots/21-download-completed.png');

  // Final confirmation
  expect(download.suggestedFilename().length).toBeGreaterThan(0);
  console.log(pageErrors);
});
