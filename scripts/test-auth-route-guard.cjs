const fs = require('fs'), path = require('path'), Module = require('module'), ts = require('typescript'), assert = require('assert/strict');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost:4001/manage/dashboard' });
for (const key of ['window', 'document', 'navigator']) Object.defineProperty(global, key, { value: dom.window[key], configurable: true });
global.IS_REACT_ACT_ENVIRONMENT = true;
const React = require('react'), { act } = React, { createRoot } = require('react-dom/client');
let route = '/dashboard', state, retried = false;
const file = path.resolve('src/context/AuthContext.tsx'), m = new Module(file, module);
m.paths = Module._nodeModulePaths(path.dirname(file)); const original = m.require.bind(m);
m.require = id => id === 'next-auth/react' ? { useSession: () => ({ ...state, update: () => { retried = true; } }) }
  : id === '@/navigation' ? { usePathname: () => route }
  : id === '@/components/backend/Layout/AccessDenied' ? { __esModule: true, default: () => React.createElement('div', { 'data-denied': true }, 'Denied') }
  : id === '@/constants/rate-calculator-menus.json' ? require('../src/constants/rate-calculator-menus.json') : original(id);
m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, file);
const { AuthProvider } = m.exports, root = createRoot(document.getElementById('root'));
async function render(user, status = 'authenticated') {
  // The access token intentionally has no embedded roles or permissions.
  state = { status, data: { accessToken: 'compact.identity.token', user } };
  await act(async () => root.render(React.createElement(AuthProvider, null, React.createElement('div', { 'data-dashboard': true }, 'Dashboard'))));
}
(async () => {
  await render({ permissions: ['view:dashboard'], roleSlug: 'admin' });
  assert.ok(document.querySelector('[data-dashboard]'));
  route = '/cms/pages';
  await render({ permissions: ['view:page-management'], roleSlug: 'admin' });
  assert.ok(document.querySelector('[data-dashboard]'));
  route = '/cms/pages/edit/1';
  await render({ permissions: ['view:page-management'], roleSlug: 'admin' });
  assert.ok(document.querySelector('[data-denied]'));
  await render({ permissions: ['edit:page-management'], roleSlug: 'admin' });
  assert.ok(document.querySelector('[data-dashboard]'));
  route = '/dashboard';
  await render({ permissions: [], roleSlug: 'super-admin' });
  assert.ok(document.querySelector('[data-dashboard]'));
  await render({ permissions: ['view:users'], roleSlug: 'admin' });
  assert.ok(document.querySelector('[data-denied]'));
  await render({ permissions: [], roleSlug: '', accessProfileUnavailable: true });
  assert.match(document.querySelector('[role="alert"]').textContent, /could not load/);
  assert.equal(document.querySelector('[data-denied]'), null);
  await act(async () => document.querySelector('button').click());
  assert.ok(retried);
  await render({}, 'loading');
  assert.match(document.body.textContent, /Loading/);
  route = '/sign-in';
  await render({}, 'unauthenticated');
  assert.ok(document.querySelector('[data-dashboard]'));
  await act(async () => root.unmount()); dom.window.close();
  console.log('PASS compact-token Admin/Super Admin access, real permission denial, loading, permission-fetch retry and public routes.');
})().catch(error => { console.error(error); process.exitCode = 1; });
