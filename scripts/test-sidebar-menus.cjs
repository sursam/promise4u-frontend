const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const mod = { exports: {} };
new Function('module', 'exports', ts.transpileModule(fs.readFileSync('src/components/backend/Layout/sidebar-menus.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText)(mod, mod.exports);
const { groupModuleMenus } = mod.exports;
const leaf = (slug, menus = []) => ({ id: slug, slug, name: slug, link: slug, menus });
const modules = { ...leaf('modules', [leaf('locations'), leaf('services'), leaf('testimonials'), leaf('custom-field-management', [leaf('custom-fields'), leaf('custom-field-groups')]), leaf('contact', [leaf('communication')])]), link: '#' };
const input = [leaf('dashboard'), modules, leaf('trusted-partners'), leaf('faq-management'), leaf('users')];
const original = JSON.stringify(input);
const result = groupModuleMenus(input);
const grouped = result.find((menu) => menu.slug === 'modules');
assert.equal(grouped.menus.length, 7);
for (const name of ['locations', 'services', 'testimonials', 'custom-field-management', 'contact', 'trusted-partners', 'faq-management']) assert.ok(grouped.menus.some((menu) => menu.slug === name), name);
assert.equal(grouped.menus.find((menu) => menu.slug === 'custom-field-management').menus.length, 2);
assert.equal(JSON.stringify(input), original, 'input is not mutated');
assert.deepEqual(groupModuleMenus([modules]), [modules], 'already grouped menu is preserved');
const mixed = groupModuleMenus([modules, leaf('location-management', [leaf('locations')]), leaf('trusted-partners')]);
assert.equal(mixed[0].menus.filter((menu) => menu.slug === 'locations').length, 1, 'duplicate modules merged');
const restricted = groupModuleMenus([leaf('modules', [leaf('services')]), leaf('faq-management')]);
assert.deepEqual(restricted[0].menus.map((menu) => menu.slug), ['services', 'faq-management'], 'does not invent unauthorized modules');
const legacy = groupModuleMenus([leaf('dashboard'), leaf('location-management', [leaf('locations')]), leaf('service-management', [leaf('services')])]);
assert.deepEqual(legacy[1].menus.map((menu) => menu.slug), ['locations', 'services']);
console.log('PASS existing Modules children, mixed/legacy menu trees, nested children, deduplication, permission-filtered menus and immutable input');
