import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const config = {
  publicUrl: process.env.REG_E2E_URL || 'https://ignitecuriosity.org/register.html',
  formEndpointPart: 'door.taolearning.org/api/form',
  subscriptionId: process.env.AZURE_SUBSCRIPTION_ID || '6e60a8fd-9992-4ff7-8a3e-db96b4dfed4f',
  logicResourceGroup: process.env.REG_E2E_LOGIC_RG || 'FocusPass',
  workflowName: process.env.REG_E2E_WORKFLOW || 'FocusPass-Registration',
  displayName: 'Codex Registration E2E Test',
  firstName: 'Codex',
  lastName: 'Registration Test',
  upn: 'codexregistratione2etest@focuspass.com',
  github: 'codex-registration-e2e',
  timeoutMs: Number(process.env.REG_E2E_TIMEOUT_MS || 8 * 60 * 1000)
};

const groups = {
  dreamHive: 'fd76ec71-2125-4d46-833f-f9c67b2715b6',
  dreamQuest: 'c76141ba-21e2-4fe3-ac61-9553a8cbb250',
  focusHive: 'e7e868db-ccde-4982-8ce8-89dee015794e'
};

const tables = [
  {
    name: 'FocusPass',
    drive: 'b!O9bYR-bFMEOOeYYawXvD8wpbpHyTxh5BuC_pbnDjnp84ICk03xwvQJhCLrdRkTQ1',
    item: '01L3DZ62GEOAJWMPMUIRGZATE2TN4HGHG5',
    table: '{CD9B1FFC-E8D4-4185-B0B9-5B2AC19C4ED0}',
    matchColumns: ['User_ID', 'Display_Name', 'Email', 'Email2']
  },
  {
    name: 'Dreamers',
    drive: 'b!7pEv5VN4MUK3vH5UU8SYqmxWxm_riMVBtZmGlCy1MW2a-TaHy0COTJIW3-NCJA1l',
    item: '01JF7TUWTTKXNT3ZNKUBAZIT6M47CL23XB',
    table: '{FA743DE6-758C-4501-9E1C-4C198B64BE68}',
    matchColumns: ['User_ID', 'Display_Name', 'Email', 'Email2']
  },
  {
    name: 'AI Usage',
    drive: 'b!O9bYR-bFMEOOeYYawXvD8wpbpHyTxh5BuC_pbnDjnp84ICk03xwvQJhCLrdRkTQ1',
    item: '01L3DZ62GEOAJWMPMUIRGZATE2TN4HGHG5',
    table: '{FEC4CA4E-1EE6-4397-97E8-C6959F4350E4}',
    matchColumns: ['Display name', 'Object Id']
  }
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const normalize = (value) => String(value ?? '').trim().toLowerCase();
const now = () => new Date().toISOString();

function log(message) {
  console.log(`[${now()}] ${message}`);
}

async function setChecked(page, selector) {
  await page.evaluate((targetSelector) => {
    const input = document.querySelector(targetSelector);
    if (!input) {
      throw new Error(`Missing input ${targetSelector}`);
    }
    input.checked = true;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, selector);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024
  });
  if (result.status !== 0 && !options.allowFailure) {
    throw new Error([
      `${command} ${args.join(' ')} failed with exit ${result.status}`,
      result.stdout.trim(),
      result.stderr.trim()
    ].filter(Boolean).join('\n'));
  }
  const stdout = result.stdout.trim();
  if (options.json) {
    return stdout ? JSON.parse(stdout) : null;
  }
  return stdout;
}

function azRest(method, url, options = {}) {
  const args = ['rest', '--method', method, '--url', url, '--output', options.output || 'json'];
  if (options.body) {
    args.push('--body', JSON.stringify(options.body));
  }
  if (options.headers) {
    for (const [key, value] of Object.entries(options.headers)) {
      args.push('--headers', `${key}=${value}`);
    }
  }
  return run('az', args, { json: options.output !== 'none', allowFailure: options.allowFailure });
}

function armUrl(path) {
  return `https://management.azure.com/subscriptions/${config.subscriptionId}/resourceGroups/${config.logicResourceGroup}/providers/Microsoft.Logic/workflows/${config.workflowName}${path}`;
}

function tableBase(table) {
  return `https://graph.microsoft.com/v1.0/drives/${table.drive}/items/${table.item}/workbook/tables/${encodeURIComponent(table.table)}`;
}

function odata(value) {
  return String(value).replaceAll("'", "''");
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} for ${url}\n${text}`);
  }
  return text ? JSON.parse(text) : null;
}

async function findUsers() {
  const filter = [
    `userPrincipalName eq '${odata(config.upn)}'`,
    `mail eq '${odata(config.upn)}'`,
    `displayName eq '${odata(config.displayName)}'`
  ].join(' or ');
  const url = `https://graph.microsoft.com/v1.0/users?$filter=${encodeURIComponent(filter)}&$select=id,displayName,userPrincipalName,mail`;
  return azRest('GET', url).value || [];
}

async function findDeletedUsers() {
  const filter = [
    `userPrincipalName eq '${odata(config.upn)}'`,
    `mail eq '${odata(config.upn)}'`,
    `displayName eq '${odata(config.displayName)}'`
  ].join(' or ');
  const url = `https://graph.microsoft.com/v1.0/directory/deletedItems/microsoft.graph.user?$filter=${encodeURIComponent(filter)}&$select=id,displayName,userPrincipalName,mail`;
  return azRest('GET', url).value || [];
}

async function deleteAndPurgeUser(user) {
  log(`Deleting Entra test user ${user.userPrincipalName || user.displayName} (${user.id})`);
  azRest('DELETE', `https://graph.microsoft.com/v1.0/users/${user.id}`, {
    output: 'none',
    allowFailure: true
  });
  await sleep(3000);
  azRest('DELETE', `https://graph.microsoft.com/v1.0/directory/deletedItems/${user.id}`, {
    output: 'none',
    allowFailure: true
  });
}

async function purgeDeletedUsers() {
  for (const user of await findDeletedUsers()) {
    log(`Purging deleted Entra test user ${user.userPrincipalName || user.displayName} (${user.id})`);
    azRest('DELETE', `https://graph.microsoft.com/v1.0/directory/deletedItems/${user.id}`, {
      output: 'none',
      allowFailure: true
    });
  }
}

async function listAllRows(table) {
  const rows = [];
  let url = `${tableBase(table)}/rows?$top=5000`;
  while (url) {
    const data = azRest('GET', url);
    rows.push(...(data.value || []));
    url = data['@odata.nextLink'] || '';
  }
  return rows;
}

async function columnMap(table) {
  const columns = azRest('GET', `${tableBase(table)}/columns`).value || [];
  return new Map(columns.map((column) => [column.name, column.index]));
}

function rowMatches(row, columns, table, userIds = []) {
  const values = row.values?.[0] || [];
  const targets = new Set([
    normalize(config.displayName),
    normalize(config.upn),
    ...userIds.map(normalize)
  ].filter(Boolean));
  for (const columnName of table.matchColumns) {
    const index = columns.get(columnName);
    if (index === undefined) {
      continue;
    }
    if (targets.has(normalize(values[index]))) {
      return true;
    }
  }
  return false;
}

async function deleteWorkbookRows(userIds = []) {
  for (const table of tables) {
    for (let attempt = 1; attempt <= 6; attempt += 1) {
      const columns = await columnMap(table);
      const rows = await listAllRows(table);
      const matches = rows
        .filter((row) => rowMatches(row, columns, table, userIds))
        .sort((left, right) => right.index - left.index);

      if (!matches.length) {
        break;
      }

      for (const row of matches) {
        log(`Deleting ${table.name} workbook row index ${row.index} (attempt ${attempt})`);
        if (attempt <= 3) {
          azRest('DELETE', `${tableBase(table)}/rows/itemAt(index=${row.index})`, {
            output: 'none',
            allowFailure: true
          });
        } else {
          azRest('POST', `${tableBase(table)}/rows/itemAt(index=${row.index})/range/delete`, {
            body: { shift: 'Up' },
            output: 'none',
            allowFailure: true
          });
        }
      }

      await sleep(2000 * attempt);
    }
  }
}

async function listRuns(top = 100) {
  const data = azRest('GET', armUrl(`/runs?api-version=2016-06-01&$top=${top}`));
  return data.value || [];
}

async function runDetails(runId) {
  return azRest('GET', armUrl(`/runs/${runId}?api-version=2016-06-01`));
}

async function actionDetails(runId, actionName, allowFailure = false) {
  return azRest('GET', armUrl(`/runs/${runId}/actions/${actionName}?api-version=2016-06-01`), { allowFailure });
}

async function cancelTestRuns() {
  for (const run of await listRuns(100)) {
    const status = run.properties?.status;
    if (!['Running', 'Waiting'].includes(status)) {
      continue;
    }
    const form = await formDataForRun(run.name).catch(() => ({}));
    if (normalize(form.Display_Name) === normalize(config.displayName) || normalize(form.Email) === normalize(config.upn)) {
      log(`Canceling existing test workflow run ${run.name}`);
      azRest('POST', armUrl(`/runs/${run.name}/cancel?api-version=2016-06-01`), {
        output: 'none',
        allowFailure: true
      });
    }
  }
}

async function formDataForRun(runId) {
  const details = await runDetails(runId);
  const outputsUri = details.properties?.trigger?.outputsLink?.uri;
  if (!outputsUri) {
    return {};
  }
  const outputs = await fetchJson(outputsUri);
  const fields = outputs?.body?.['$formdata'] || [];
  return Object.fromEntries(fields.map((entry) => [entry.key, entry.value]));
}

async function cleanup(label, userIds = []) {
  log(`Starting ${label} cleanup`);
  await cancelTestRuns();

  const activeUsers = await findUsers();
  const activeIds = activeUsers.map((user) => user.id);
  for (const user of activeUsers) {
    await deleteAndPurgeUser(user);
  }
  await purgeDeletedUsers();
  await deleteWorkbookRows([...userIds, ...activeIds]);
  log(`Finished ${label} cleanup`);
}

async function submitLiveForm() {
  log(`Opening ${config.publicUrl}`);
  const browser = await chromium.launch({ headless: process.env.HEADFUL !== '1' });
  const page = await browser.newPage();

  const beforeSubmit = new Date();
  let formResponseBody = '';
  try {
    await page.goto(config.publicUrl, { waitUntil: 'networkidle', timeout: 60000 });

    await page.fill('#Prefix', 'Mx');
    await page.fill('#First_Name', config.firstName);
    await page.fill('#Last_Name', config.lastName);
    await page.fill('#Display_Name', config.displayName);
    await page.fill('#Email', config.upn);
    await page.fill('#Phone_Number', '15555550123');
    await page.fill('#Birth_Date', '01/01/2000');
    await page.selectOption('#Gender', 'Other');
    await setChecked(page, '#driverLicenseNo');
    await setChecked(page, '#bgCheckYes');
    await setChecked(page, '#drugTestYes');

    await page.fill('#GitHub_Username', config.github);
    await page.fill('#LinkedIn_Username', config.github);
    await page.fill('#MS_Learn_Username', config.github);
    await page.fill('#Resume', 'https://example.com/codex-registration-e2e.pdf');
    await page.selectOption('#SMILE_Space', 'Own Home');

    await page.fill('#Address', '123 Test Automation Way');
    await page.fill('#City', 'Testville');
    await page.fill('#Zip_Code', '10001');
    await page.selectOption('#Location', 'USA');

    await page.selectOption('#Education_Level', 'Some College');
    await page.selectOption('#Time_Interest', 'Flexible');
    await setChecked(page, '#internship');

    await page.evaluate(() => {
      window.speedTestButtonClicked = true;
      const result = document.querySelector('#speedTestResult');
      result.value = '42';
      result.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await page.evaluate(() => {
      for (const skill of [
        'Skill_Communication',
        'Skill_Leadership',
        'Skill_Research',
        'Skill_Project_Management',
        'Skill_Sales',
        'Skill_Agile_Development',
        'Skill_Office_365',
        'Skill_Teamwork'
      ]) {
        const input = document.querySelector(`#${skill}`);
        input.value = '3';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    await page.selectOption('#Currency', 'US Dollar');
    await page.fill('#Prev_Salary', '0');
    await page.fill('#USDT', '');
    await page.fill('#Binance_Pay_ID', '');
    await page.fill('#Message', 'Automated private e2e registration test. This disposable account must be deleted after verification.');
    await page.fill('#Reference', 'Private e2e test');
    await page.fill('#Invite_Code', 'E2E-TEST');
    await setChecked(page, '#Correspondence_Accept');
    await setChecked(page, '#Understand_Days');
    await setChecked(page, '#Policy_Terms');

    const validationErrors = await page.evaluate(() => validate(document.querySelector('#registerForm'), constraints) || {});
    if (Object.keys(validationErrors).length) {
      throw new Error(`Client validation failed: ${JSON.stringify(validationErrors, null, 2)}`);
    }

    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().includes(config.formEndpointPart) && res.request().method() === 'POST', { timeout: 90000 }),
      page.click('button[type="submit"]')
    ]);
    formResponseBody = await response.text();
    if (response.status() !== 200) {
      throw new Error(`Form POST returned HTTP ${response.status()}: ${formResponseBody}`);
    }

    await page.waitForSelector('.swal2-title, .swal-title', { timeout: 30000 }).catch(() => {});
    log(`Form POST succeeded with HTTP 200; body: ${formResponseBody}`);
  } finally {
    await browser.close();
  }

  return { beforeSubmit, formResponseBody };
}

async function findMatchingRun(afterTime) {
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    for (const run of await listRuns(25)) {
      const start = new Date(run.properties?.startTime || 0);
      if (start < afterTime) {
        continue;
      }
      const form = await formDataForRun(run.name).catch(() => ({}));
      if (normalize(form.Display_Name) === normalize(config.displayName) && normalize(form.Email) === normalize(config.upn)) {
        log(`Matched Logic App run ${run.name} with status ${run.properties.status}`);
        return run.name;
      }
    }
    await sleep(5000);
  }
  throw new Error('Timed out waiting for matching Logic App run');
}

async function approvalWebhook(runId) {
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    const action = await actionDetails(runId, 'Curiosity_Coaches_Approval', true);
    if (action?.properties?.status === 'Waiting') {
      const histories = azRest('GET', armUrl(`/runs/${runId}/actions/Curiosity_Coaches_Approval/requestHistories?api-version=2016-06-01`)).value || [];
      if (histories.length) {
        const request = await fetchJson(histories[0].properties.request.bodyLink.uri);
        const response = await fetchJson(histories[0].properties.response.bodyLink.uri);
        return {
          notificationUrl: request.notificationUrl,
          messageId: response.id
        };
      }
    }
    await sleep(5000);
  }
  throw new Error('Timed out waiting for Teams approval webhook subscription');
}

async function approveRun(runId) {
  const webhook = await approvalWebhook(runId);
  log(`Approving test run ${runId} through its Logic App webhook callback`);
  const payload = {
    responseTime: now(),
    responder: {
      id: 'codex-registration-e2e',
      displayName: 'Codex Registration E2E Harness',
      email: config.upn
    },
    submitActionId: 'Approve',
    messageId: webhook.messageId,
    data: {
      action: 'approve'
    }
  };
  const response = await fetch(webhook.notificationUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Approval callback failed with HTTP ${response.status}: ${text}`);
  }
  log(`Approval callback accepted with HTTP ${response.status}`);
}

async function waitForRun(runId) {
  const deadline = Date.now() + config.timeoutMs;
  while (Date.now() < deadline) {
    const details = await runDetails(runId);
    const status = details.properties?.status;
    log(`Run ${runId} status: ${status}`);
    if (status === 'Succeeded') {
      return details;
    }
    if (['Failed', 'Cancelled', 'TimedOut'].includes(status)) {
      throw new Error(`Run ${runId} ended with status ${status}`);
    }
    await sleep(10000);
  }
  throw new Error(`Timed out waiting for run ${runId}`);
}

async function verifyUser() {
  const users = await findUsers();
  if (users.length !== 1) {
    throw new Error(`Expected one active test user, found ${users.length}`);
  }
  const user = users[0];
  const membershipIds = new Set(azRest('POST', `https://graph.microsoft.com/v1.0/users/${user.id}/checkMemberGroups`, {
    body: { groupIds: Object.values(groups) }
  }).value || []);
  for (const [name, id] of Object.entries(groups)) {
    if (!membershipIds.has(id)) {
      throw new Error(`User ${user.id} is missing group membership ${name} (${id})`);
    }
  }
  log(`Verified Entra test user ${user.userPrincipalName} (${user.id}) and required group memberships`);
  return user;
}

async function countWorkbookRows(userId) {
  const counts = {};
  for (const table of tables) {
    const columns = await columnMap(table);
    const rows = await listAllRows(table);
    counts[table.name] = rows.filter((row) => rowMatches(row, columns, table, [userId])).length;
  }
  return counts;
}

async function verifyWorkbookRows(userId) {
  const counts = await countWorkbookRows(userId);
  for (const [table, count] of Object.entries(counts)) {
    if (count < 1) {
      throw new Error(`Expected at least one ${table} workbook row for ${userId}, found ${count}`);
    }
  }
  log(`Verified workbook rows: ${JSON.stringify(counts)}`);
}

async function assertClean() {
  const activeUsers = await findUsers();
  const deletedUsers = await findDeletedUsers();
  const workbookCounts = await countWorkbookRows('');
  const remainingRows = Object.values(workbookCounts).reduce((sum, count) => sum + count, 0);
  if (activeUsers.length || deletedUsers.length || remainingRows) {
    throw new Error(`Cleanup incomplete: activeUsers=${activeUsers.length}, deletedUsers=${deletedUsers.length}, workbookRows=${JSON.stringify(workbookCounts)}`);
  }
}

async function main() {
  run('az', ['account', 'show'], { json: true });
  await cleanup('pre-test');

  let createdUserId = '';
  try {
    const submission = await submitLiveForm();
    const runId = await findMatchingRun(submission.beforeSubmit);
    await approveRun(runId);
    await waitForRun(runId);

    const user = await verifyUser();
    createdUserId = user.id;
    await verifyWorkbookRows(user.id);
    log(`E2E registration passed for ${config.displayName}`);
  } finally {
    await cleanup('post-test', createdUserId ? [createdUserId] : []);
    await assertClean();
  }

  log('Private registration e2e completed and all disposable test artifacts were removed');
}

main().catch(async (error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
