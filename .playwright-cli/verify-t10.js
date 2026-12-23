async (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERR: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);

  // 1. Default Lobby view + transparent bg check
  const lobbyCheck = await page.evaluate(() => {
    const enterBtn = document.querySelector('[data-testid="lobby-enter-board"]');
    const bgLayer = document.getElementById('page-bg-layer');
    const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const bodyText = document.body.innerText;
    return {
      hasEnterBtn: Boolean(enterBtn),
      hasBgLayer: Boolean(bgLayer),
      bgLayerZ: bgLayer ? getComputedStyle(bgLayer).zIndex : null,
      htmlBg,
      bodyBg,
      has100Label: bodyText.includes('/100'),
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth
    };
  });
  await page.screenshot({ path: '.playwright-cli/t10-lobby-play.png', fullPage: false });

  // 2. Test Hồ sơ tab
  await page.getByRole('tab', { name: /Hồ sơ/i }).click();
  await page.waitForTimeout(300);
  const nameInput = page.locator('input[type="text"]').first();
  if (await nameInput.count()) {
    await nameInput.fill('Kỳ Thủ Minh');
    const saveBtn = page.getByRole('button', { name: /Lưu hồ sơ/i });
    if (await saveBtn.count()) await saveBtn.click();
    await page.waitForTimeout(300);
  }
  const savedNameOk = await page.evaluate(() => document.body.innerText.includes('Kỳ Thủ Minh'));
  await page.screenshot({ path: '.playwright-cli/t10-lobby-profile.png', fullPage: false });

  // 3. Test List Character tab
  await page.getByRole('tab', { name: /List Character/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: '.playwright-cli/t10-lobby-chars.png', fullPage: false });

  // 4. Test Thành tựu tab + pagination
  await page.getByRole('tab', { name: /Thành tựu/i }).click();
  await page.waitForTimeout(350);
  const achPage1 = await page.evaluate(() => document.body.innerText.includes('100') && document.body.innerText.includes('Trang 1'));
  const nextPageBtn = page.getByRole('button', { name: /^Sau$/i });
  if (await nextPageBtn.count()) {
    await nextPageBtn.click();
    await page.waitForTimeout(250);
  }
  const achPage2 = await page.evaluate(() => document.body.innerText.includes('Trang 2'));
  await page.screenshot({ path: '.playwright-cli/t10-lobby-ach.png', fullPage: false });

  // 5. Open Nền / GIF from Lobby -> verify SkinModal opens straight on Nền trang tab
  await page.getByRole('button', { name: /Nền \/ GIF/i }).click();
  await page.waitForTimeout(350);
  const bgTabSelected = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const pageTab = tabs.find((t) => /Nền trang/i.test(t.textContent || ''));
    return pageTab ? pageTab.getAttribute('aria-selected') : null;
  });
  await page.screenshot({ path: '.playwright-cli/t10-lobby-bg-modal.png', fullPage: false });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);

  // 6. Back to Play tab -> enter chessboard -> play e4 -> return to Lobby
  await page.getByRole('tab', { name: /^Play$/i }).click();
  await page.waitForTimeout(250);
  await page.locator('[data-testid="lobby-enter-board"]').first().click();
  await page.waitForTimeout(700);
  const inGameHeader = await page.locator('[data-testid="btn-back-lobby"]').isVisible();
  const e2 = page.locator('[data-square="e2"]');
  const e4 = page.locator('[data-square="e4"]');
  let movedE4 = false;
  if (await e2.count() && await e4.count()) {
    await e2.click();
    await page.waitForTimeout(150);
    await e4.click();
    movedE4 = true;
    await page.waitForTimeout(650);
  }
  await page.screenshot({ path: '.playwright-cli/t10-game-after-e4.png', fullPage: false });

  await page.locator('[data-testid="btn-back-lobby"]').click();
  await page.waitForTimeout(400);
  const backLobby = await page.evaluate(() => {
    const t = document.body.innerText;
    return {
      backOk: Boolean(document.querySelector('[data-testid="lobby-enter-board"]')),
      has1of100: t.includes('1/100') || t.includes('1 / 100')
    };
  });

  // 7. Mobile 390x844 Lobby overflow check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(350);
  const mobile = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth
  }));
  await page.screenshot({ path: '.playwright-cli/t10-mobile-lobby.png', fullPage: false });

  return { lobbyCheck, savedNameOk, achPage1, achPage2, bgTabSelected, inGameHeader, movedE4, backLobby, mobile, errors };
}
