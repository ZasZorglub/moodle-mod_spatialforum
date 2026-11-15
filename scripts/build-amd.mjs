// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <https://www.gnu.org/licenses/>.

/**
 * Samtalespor spatial discussion activity.
 *
 * @package    mod_spatialforum
 * @copyright  2026 Anders Christian Sloth
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {transformSync} from '@babel/core';
import presetEnv from '@babel/preset-env';
import {minify} from 'terser';

// Keep shipped AMD wrappers reproducible without a Moodle checkout.
for (const name of ['spatialforum', 'excerpts', 'drafts']) {
    const source = readFileSync(new URL(`../amd/src/${name}.js`, import.meta.url), 'utf8');
    if (!source.includes('export const init =')) throw new Error(`Unexpected module export: ${name}`);
    const dependencies = name === 'drafts' ? '["editor_tiny/editor"],function(Tiny)' : name === 'spatialforum' ?
        '["core/fragment","core/templates"],function(Fragment,Templates)' : '[],function()';
    const wrapper = `define("mod_spatialforum/${name}",${dependencies}{\n` +
        source.replace(/^import \* as \w+ from '[^']+';\n/gm, '').replace('export const init =', 'const init =') +
        '\nreturn {init};\n});\n';
    const transformed = transformSync(wrapper, {
        configFile: false,
        babelrc: false,
        sourceType: 'script',
        presets: [[presetEnv, {targets: {chrome: '80', firefox: '78', safari: '13.1'}, modules: false}]],
    }).code;
    const result = await minify(transformed, {
        sourceMap: {filename: `${name}.min.js`, url: `${name}.min.js.map`},
        format: {
            comments: false,
            preamble: source.match(/\/\*\*[\s\S]*?\*\//)[0],
        },
    });
    const code = result.code + '\n';
    new Script(code, {filename: name});
    const target = fileURLToPath(new URL(`../amd/build/${name}.min.js`, import.meta.url));
    if (process.argv.includes('--check')) {
        if (readFileSync(target, 'utf8') !== code) throw new Error(`Stale AMD build: ${name}`);
        if (readFileSync(target + '.map', 'utf8') !== result.map + '\n') throw new Error(`Stale AMD map: ${name}`);
    } else {
        writeFileSync(target, code);
        writeFileSync(target + '.map', result.map + '\n');
    }
}
console.log('Verified reproducible Moodle AMD modules.');
