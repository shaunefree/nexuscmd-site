import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';

const hr = (await import('../api/_nn/hr.js')).default || await import('../api/_nn/hr.js');

function response() {
  const headers = {};
  return {
    statusCode: 0,
    headers,
    body: '',
    setHeader(name, value) { headers[name] = value; },
    end(body = '') { this.body = body; },
  };
}

function signedCookie(password) {
  const expiry = String(Date.now() + 60_000);
  const signature = crypto.createHmac('sha256', password).update(expiry).digest('base64url');
  return `nn_session=${expiry}.${signature}`;
}

test('HR page exposes the required protected resources and pending acknowledgement state', () => {
  assert.match(hr.PAGE, /Human Resources/);
  assert.match(hr.PAGE, /href="\/nibblenation\/offboarding"/);
  assert.match(hr.PAGE, /href="\/nibblenation\/hr\/handbook" download/);
  assert.match(hr.PAGE, /mailto:shaun@nibblenation\.com/);
  assert.match(hr.PAGE, /mailto:t\.harvey@nibblenation\.com/);
  assert.match(hr.PAGE, /Management Acknowledgement Form/);
  assert.match(hr.PAGE, /aria-disabled="true">Download coming soon/);
  assert.match(hr.PAGE, /revised provisional/i);
});

test('protected router gates HR and serves the exact supplied handbook', async () => {
  process.env.NIBBLE_PASSWORD = 'test-password-only';
  const nn = (await import('../api/nn.js')).default || await import('../api/nn.js');

  const unauthenticated = response();
  await nn({ method: 'GET', query: { p: 'hr' }, headers: {} }, unauthenticated);
  assert.equal(unauthenticated.statusCode, 401);

  const cookie = signedCookie(process.env.NIBBLE_PASSWORD);
  const page = response();
  await nn({ method: 'GET', query: { p: 'hr' }, headers: { cookie } }, page);
  assert.equal(page.statusCode, 200);
  assert.match(page.body, /Human Resources/);

  const download = response();
  await nn({ method: 'GET', query: { p: 'hr/handbook' }, headers: { cookie } }, download);
  assert.equal(download.statusCode, 200);
  assert.equal(download.headers['Content-Type'], 'application/pdf');
  assert.match(download.headers['Content-Disposition'], /attachment/);
  assert.ok(Buffer.isBuffer(download.body));
  assert.equal(download.body.subarray(0, 4).toString(), '%PDF');
  assert.equal(
    crypto.createHash('sha256').update(download.body).digest('hex'),
    'c2d66525df200f7687053b6b0fe2c875db1565dc4e0ec958dad00d14e2b84571'
  );
});

test('HR routes reject unsupported methods', async () => {
  process.env.NIBBLE_PASSWORD = 'test-password-only';
  const nn = (await import('../api/nn.js')).default || await import('../api/nn.js');
  const cookie = signedCookie(process.env.NIBBLE_PASSWORD);
  for (const p of ['hr', 'hr/handbook']) {
    const res = response();
    await nn({ method: 'POST', query: { p }, headers: { cookie } }, res);
    assert.equal(res.statusCode, 405);
  }
});
