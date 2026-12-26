const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost' });
for (const key of ['window', 'document', 'HTMLElement', 'HTMLFormElement', 'HTMLInputElement', 'MutationObserver', 'Event']) global[key] = dom.window[key];
global.IS_REACT_ACT_ENVIRONMENT = true;
function load(relative, aliases = {}) {
  const filename = path.join(root, relative), mod = new Module(filename, module);
  mod.paths = Module._nodeModulePaths(root);
  const original = mod.require.bind(mod);
  mod.require = request => aliases[request] || original(request);
  mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
  return mod.exports;
}
const validation = load('src/utils/form-validation.ts');
function form(html) { const element = document.createElement('form'); element.innerHTML = html; document.body.append(element); return element; }
function validate(element) { const fields = validation.collectFormFields(element, true); return validation.buildFormSchema(fields).validateSync(Object.fromEntries(fields.map(field => [field.key, field.value])), { abortEarly: false }); }
let cases = 0;
function test(name, fn) { fn(); cases++; console.log('PASS', name); }
test('required whitespace is rejected and markers are not duplicated', () => {
  const element = form('<label for="name">Name</label><input id="name" required value="   ">');
  assert.throws(() => validate(element)); assert.throws(() => validate(element));
  assert.equal(element.querySelectorAll('[data-yup-required-marker]').length, 1);
});
test('conditional required markers disappear when fields become optional', () => {
  const element = form('<label for="optional">Password</label><input id="optional" required>');
  validation.collectFormFields(element, true); element.querySelector('input').required = false;
  validation.collectFormFields(element, true);
  assert.equal(element.querySelectorAll('[data-yup-required-marker]').length, 0); assert.doesNotThrow(() => validate(element));
});
test('an existing required mark validates without adding another star', () => {
  const element = form('<div><label>Name <span class="required-mark">*</span></label><input value=""></div>');
  assert.throws(() => validate(element)); assert.equal(element.querySelectorAll('.required-mark').length, 1);
});
test('invalid emails are rejected and optional empty email passes', () => {
  const element = form('<input type="email" value="invalid">'); assert.throws(() => validate(element));
  element.querySelector('input').value = ''; assert.doesNotThrow(() => validate(element));
});
test('zero remains valid for a nonnegative field and max/integer limits work', () => {
  const element = form('<input type="number" min="0" max="100" step="1" required value="0">'); assert.doesNotThrow(() => validate(element));
  element.querySelector('input').value = '101'; assert.throws(() => validate(element));
  element.querySelector('input').value = '1.5'; assert.throws(() => validate(element));
});
test('mismatched passwords are rejected even while visible', () => {
  const element = form('<input type="text" name="password" value="secret123!"><input type="text" name="confirmPassword" value="different">'); assert.throws(() => validate(element));
});
test('password whitespace is preserved when visibility changes', () => {
  const element = form('<input type="password" name="password" value="secret123! "><input type="text" name="confirmPassword" value="secret123! ">'); assert.doesNotThrow(() => validate(element));
});
test('invalid URLs are rejected while optional empty URLs pass', () => {
  const element = form('<input type="url" value="invalid">'); assert.throws(() => validate(element));
  element.querySelector('input').value = ''; assert.doesNotThrow(() => validate(element));
});
test('disabled fields are excluded from validation', () => { assert.doesNotThrow(() => validate(form('<fieldset disabled><input required></fieldset>'))); });
test('unselected required checkbox is rejected', () => { assert.throws(() => validate(form('<input type="checkbox" required>'))); });
test('numeric patterns reject excess precision', () => { assert.throws(() => validate(form('<input type="number" pattern="\\d{1,12}(\\.\\d{1,6})?" value="1.1234567">'))); });
(async () => {
  const React = require('react');
  const { createRoot } = require('react-dom/client');
  const Form = load('src/components/backend/Forms/ValidatedForm.tsx', { '@/utils/form-validation': validation }).default;
  let submissions = 0;
  const renderer = createRoot(document.getElementById('root'));
  await React.act(async () => renderer.render(React.createElement(Form, { onSubmit: event => { event.preventDefault(); submissions++; } }, React.createElement(Form.Group, { controlId: 'integration-name' }, React.createElement(Form.Label, null, 'Name'), React.createElement(Form.Control, { required: true })), React.createElement('button', { type: 'submit' }, 'Save'))));
  const element = document.querySelector('#root form');
  await React.act(async () => element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  assert.equal(submissions, 0); assert.ok(element.querySelector('[aria-invalid="true"]')); assert.equal(element.querySelector('[role="alert"]'), null); assert.equal(element.querySelectorAll('[data-yup-required-marker]').length, 1);
  const invalid = element.querySelector('[aria-invalid="true"]');
  assert.equal(document.getElementById(invalid.getAttribute('aria-describedby')).textContent, 'Name is required');
  assert.ok(!element.textContent.includes('Please check the highlighted fields.'));
  element.querySelector('input').value = 'Validated name';
  await React.act(async () => element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  assert.equal(submissions, 1);
  await React.act(async () => renderer.unmount());
  console.log(`PASS form submission is blocked until valid; ${cases + 1} validation checks passed`);
  dom.window.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
