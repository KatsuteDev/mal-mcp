/*
 * Copyright (C) 2026 Katsute <https://github.com/Katsute>
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, version 3 of the License.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import {packExtension} from "@anthropic-ai/mcpb/cli";
import {execSync} from "child_process";
import {cpSync, readFileSync, writeFileSync} from "fs";

// staging
const dir = "staging";

// package files
for(const file of ["dist", "LICENSE", "package.json", "package-lock.json", "assets/icon-256.png"])
    cpSync(file, `${dir}/${file}`, {recursive: true});

const manifest = JSON.parse(readFileSync("manifest.json", {encoding: "utf-8"}));

writeFileSync(`${dir}/manifest.json`, JSON.stringify({
    ...manifest,
    version: JSON.parse(readFileSync("package.json", {encoding: "utf-8"})).version // override with version in package json if mismatch
}, null, 4));

execSync("npm ci --omit=dev --ignore-scripts --no-audit --no-fund", {cwd: dir, stdio: "inherit"}); // build prod skip dev deps

// pack to mcp
if(!await packExtension({extensionPath: dir, outputPath: `${manifest.name}.mcpb`}))
    process.exit(1);