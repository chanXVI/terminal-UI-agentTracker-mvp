const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { _electron: electron } = require('playwright-core');

test('each desk keeps its shell and output when another shell exits', { timeout: 30_000 }, async () => {
  const app = await electron.launch({
    args: [path.resolve(__dirname, '..')],
    env: { ...process.env, SHELL: '/bin/sh', ENV: '' },
    timeout: 10_000,
  });

  try {
    const window = await app.firstWindow();
    window.setDefaultTimeout(5_000);
    const deskA = window.getByRole('region', { name: 'Desk A terminal' });
    const deskB = window.getByRole('region', { name: 'Desk B terminal' });
    async function command(desk, line) {
      await desk.locator('.xterm-helper-textarea').focus();
      await window.keyboard.type(line);
      await window.keyboard.press('Enter');
    }
    await window.getByText('Desk A · Shell running', { exact: true }).waitFor();
    await command(deskA, "desk=A && echo fir''st");
    await deskA.getByText('first', { exact: true }).waitFor();
    await window.getByRole('button', { name: 'Desk B' }).click();
    await window.getByText('Desk B · Shell running', { exact: true }).waitFor();
    await command(deskB, "desk=B && echo sec''ond");
    await deskB.getByText('second', { exact: true }).waitFor();
    assert.equal(await deskB.getByText('first', { exact: true }).count(), 0);

    await window.getByRole('button', { name: 'Desk A' }).click();
    await deskA.getByText('first', { exact: true }).waitFor();
    assert.equal(await deskA.getByText('second', { exact: true }).count(), 0);
    await command(deskA, 'exit');
    await window.getByText('Desk A · Exited', { exact: true }).waitFor();
    await window.getByRole('button', { name: 'Desk B' }).click();
    await command(deskB, 'echo "still-$desk"');
    await deskB.getByText('still-B', { exact: true }).waitFor();
  } finally {
    await app.close();
  }
});
