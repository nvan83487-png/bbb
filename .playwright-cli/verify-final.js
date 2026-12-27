async (page) => {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('WebSocket') && !txt.includes('stockfish')) errors.push(txt);
    }
  });
  page.on('pageerror', (err) => errors.push(String(err)));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  const report = {};
  report.lobbyOverflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  report.bgLayerExists = await page.locator('#page-bg-layer').count();
  await page.screenshot({ path: '.playwright-cli/verify-lobby-desktop.png', fullPage: false });

  // 1) Lobby Profile tab -> select Empath class
  await page.getByRole('tab', { name: /Hồ sơ/i }).click();
  await page.waitForTimeout(250);
  const empathCard = page.getByTestId('class-card-empath');
  report.empathCardVisible = await empathCard.isVisible();
  if (report.empathCardVisible) {
    await empathCard.click();
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path: '.playwright-cli/verify-profile-classes.png', fullPage: false });
  report.lobbyHasEmpathBadge = (await page.locator('body').innerText()).includes('Nhà tâm lý');

  // 2) Achievements tab -> paginate with aria-label="Trang sau"
  await page.getByRole('tab', { name: /Thành tựu/i }).click();
  await page.waitForTimeout(300);
  const firstPageText = await page.locator('body').innerText();
  const nextBtn = page.getByRole('button', { name: 'Trang sau' });
  report.nextBtnVisible = await nextBtn.isVisible();
  if (report.nextBtnVisible) {
    await nextBtn.click();
    await page.waitForTimeout(250);
  }
  const secondPageText = await page.locator('body').innerText();
  report.achPage2Changed = firstPageText !== secondPageText && /Trang\s*2\s*\//.test(secondPageText);

  // 3) List Character -> Full-screen CharacterDetailView
  await page.getByRole('tab', { name: /List Character/i }).click();
  await page.waitForTimeout(250);
  const openCharBtn = page.locator('[data-testid^="open-character-"]').first();
  report.openCharBtnCount = await page.locator('[data-testid^="open-character-"]').count();
  await openCharBtn.click();
  await page.waitForTimeout(350);
  const cdView = page.getByTestId('character-detail-view');
  report.charDetailVisible = await cdView.isVisible();
  report.hasArtwork9x16 = await cdView.locator('[class*="aspect-[9/16]"]').count() > 0;
  await page.screenshot({ path: '.playwright-cli/verify-char-detail-overview.png', fullPage: false });

  // Switch all 4 tabs inside CharacterDetailView
  for (const label of ['Skin / Ngoại trang', 'Thoại & .txt', 'CG & Sự kiện', 'Tổng quan & Chỉ số']) {
    const t = cdView.getByRole('tab', { name: new RegExp(label, 'i') });
    if (await t.count() > 0) {
      await t.first().click();
      await page.waitForTimeout(200);
      if (label === 'Skin / Ngoại trang') {
        await page.screenshot({ path: '.playwright-cli/verify-char-detail-skins.png', fullPage: false });
      }
    }
  }
  // Go back to Lobby
  await cdView.getByRole('button', { name: /Quay lại danh sách/i }).click();
  await page.waitForTimeout(250);

  // 4) Enter Board -> verify class badge & make legal move e2 -> e4
  await page.getByRole('tab', { name: /^Play$/i }).click();
  await page.waitForTimeout(200);
  await page.getByTestId('lobby-enter-board').click();
  await page.waitForTimeout(500);
  report.boardOverflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  report.playerStripHasClass = (await page.locator('body').innerText()).includes('Nhà tâm lý');

  // Make move e2 -> e4
  const e2 = page.locator('[data-square="e2"]:visible').first();
  const e4 = page.locator('[data-square="e4"]:visible').first();
  if ((await e2.count()) > 0 && (await e4.count()) > 0) {
    await e2.click();
    await page.waitForTimeout(150);
    await e4.click();
    await page.waitForTimeout(450);
  }
  const boardTextAfterMove = await page.locator('body').innerText();
  report.moveE4Played = boardTextAfterMove.includes('e4');

  // Open Chat / Sự kiện tab and test both menus
  await page.locator('button[role="tab"]:visible:has-text("Chat / Sự kiện")').first().click();
  await page.waitForTimeout(250);
  const speechBtn = page.locator('[data-testid="btn-open-speech-menu"]:visible').first();
  report.speechBtnVisible = await speechBtn.isVisible();
  if (report.speechBtnVisible) {
    await speechBtn.click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: '.playwright-cli/verify-speech-menu.png', fullPage: false });
    const actionBtn = page.locator('[data-testid="btn-open-action-menu"]:visible').first();
    report.actionBtnVisible = await actionBtn.isVisible();
    await actionBtn.click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: '.playwright-cli/verify-action-menu.png', fullPage: false });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }

  // Return to Lobby -> check achievements updated from 0/100
  await page.getByTestId('btn-back-lobby').click();
  await page.waitForTimeout(400);
  const lobbyAfterMove = await page.locator('body').innerText();
  report.achMatch = (lobbyAfterMove.match(/(\d+)\s*\/\s*100/) || [])[0] || 'none';

  // Mobile 390x844 overflow check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  report.lobbyOverflowMobile = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  await page.screenshot({ path: '.playwright-cli/verify-lobby-mobile.png', fullPage: false });

  report.errors = errors;
  return report;
}
