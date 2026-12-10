// Shared headless Chrome for the big8-encryption captures (puppeteer-core from tools/motion-studio + the system Chrome).
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..', '..');
export const REPO = path.resolve(ROOT, '..', '..');
const require = createRequire(path.join(REPO, 'tools', 'motion-studio', 'package.json'));
const puppeteer = require('puppeteer-core');
const CHROME = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(existsSync);

export async function launch(extra = []) {
  return puppeteer.launch({executablePath: CHROME, headless: true,
    args: ['--force-color-profile=srgb', '--hide-scrollbars', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...extra]});
}

export function fileUrl(p) {
  return 'file:///' + path.resolve(p).split(path.sep).join('/');
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
