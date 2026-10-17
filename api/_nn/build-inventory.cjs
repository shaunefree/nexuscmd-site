// Regenerate the protected Inventory Conversion Calculator page from its source.
// Usage: node api/_nn/build-inventory.cjs "/path/to/3 Inventory Calculator/inventory-calculator"
// The source of truth lives in iCloud Drive (see README-nibblenation.md). The build runs the
// calculator's own test suite first and refuses to write anything if a test fails.
const fs = require('node:fs');
const path = require('node:path');
if (!process.argv[2]) throw new Error('Supply the inventory-calculator source directory');
const source = path.resolve(process.argv[2]);
const read = file => fs.readFileSync(path.join(source, file), 'utf8');

const data = require(path.join(source, 'inventory-data.js'));
const calc = require(path.join(source, 'app.js'));
require(path.join(source, 'tests/calculator-tests.js'));
const result = global.CalculatorTests.build(calc, data.INVENTORY_ITEMS);
if (result.fail) throw new Error(`${result.fail} calculator test(s) failed; nothing written`);

let page = read('index.html');
// split/join rather than String.replace: replacement text must never be read as a `$` pattern.
function replaceOnce(from, to) {
  if (page.split(from).length !== 2) throw new Error('Source changed; review release transform: ' + from);
  page = page.split(from).join(to);
}
function inline(file) {
  const body = read(file);
  if (/<\/script/i.test(body)) throw new Error(file + ' contains </script; refusing to inline');
  return body;
}
replaceOnce('<link rel="stylesheet" href="styles.css">', '<style>\n' + read('styles.css') + '\n</style>');
replaceOnce('<script src="inventory-data.js"></script>', '<script>\n' + inline('inventory-data.js') + '\n</script>');
replaceOnce('<script src="app.js"></script>', '<script>\n' + inline('app.js') + '\n</script>');
// Staff-only page: keep it out of search engines and link back to the hub.
replaceOnce('<title>Nibble Nation Inventory Calculator</title>\n',
  '<title>Nibble Nation Inventory Calculator</title>\n<meta name="robots" content="noindex, nofollow">\n');
replaceOnce('Works offline · no server, no login · built from the weekly count sheet structure only',
  'Built from the weekly count sheet structure only · <a href="/nibblenation" style="color:inherit">Back to team resources</a>');

fs.writeFileSync(path.join(__dirname, 'inventory.js'),
  '/* Generated from NN_Documents_and_Tools/3 Inventory Calculator by build-inventory.cjs ' +
  `(${result.pass}/${result.pass} calculator tests passing). Protected page lives inside the\n` +
  '   function bundle, never in the public static tree. Regenerate rather than hand-editing. */\n' +
  'module.exports = { PAGE: ' + JSON.stringify(page) + ' };\n');
console.log(`Generated protected inventory calculator (${result.pass} tests passed).`);
