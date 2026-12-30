import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_DIR = process.env.SIPA_JSDOC_DIR
    ? path.resolve(process.env.SIPA_JSDOC_DIR)
    : path.resolve(ROOT_DIR, '..', 'sipa', 'doc', 'jsdoc');
const TARGET_DIR = path.join(ROOT_DIR, 'src', 'content', 'docs', 'docs', 'api');

const CLASS_DESCRIPTIONS = {
    Sipa: 'Core framework entry point and version API for Sipa.',
    SipaBasicView: 'Shared base class for Sipa pages and layouts.',
    SipaComponent: 'Legacy JavaScript component class API (prefer SipaElement for new code).',
    SipaElement: 'Native Custom Elements base class with Light DOM, Eta v4, and morphdom.',
    SipaEnv: 'Environment, version, localhost, and debug-mode helpers.',
    SipaEvents: 'Event subscription and publishing utility.',
    SipaHelper: 'General-purpose validation, string, and object helper methods.',
    SipaHmr: 'Hot Live Reload (HMR) client engine for SipaElement components.',
    SipaHooks: 'Application lifecycle hooks for desktop pages and layouts.',
    SipaOnsen: 'OnsenUI integration entry point for mobile Sipa projects.',
    SipaOnsenHooks: 'Application lifecycle hooks for mobile OnsenUI pages and layouts.',
    SipaOnsenPage: 'Navigation and page loader API for mobile OnsenUI projects.',
    SipaPage: 'Navigation, routing, and template loader API for desktop projects.',
    SipaSerializer: 'Serialization helper supporting complex values and isolated functions.',
    SipaState: 'Three-tier state storage API (memory, session, local).',
    SipaTest: 'Testing utilities and render-throttling control for browser specs.',
    SipaUrl: 'URL parsing, query parameter, and history manipulation helpers.',
};

if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source JSDoc directory not found: ${SOURCE_DIR}`);
    process.exit(1);
}

fs.mkdirSync(TARGET_DIR, { recursive: true });

// Remove stale files that no longer exist in source
const sourceFiles = fs.readdirSync(SOURCE_DIR).filter((f) => f.endsWith('.md')).sort();
const sourceSet = new Set(sourceFiles);
for (const existing of fs.readdirSync(TARGET_DIR)) {
    if (existing.endsWith('.md') && !sourceSet.has(existing)) {
        fs.unlinkSync(path.join(TARGET_DIR, existing));
    }
}

for (const filename of sourceFiles) {
    const className = filename.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(SOURCE_DIR, filename), 'utf8');

    // Normalize line endings and clean jsdoc-to-markdown artifacts from sipa/bin/doc.mjs
    let body = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    body = body.replace(/^\s*<a name="String"><\/a>\s*/i, '');

    // Remove the duplicate top-level class heading (`## ClassName`) so Starlight's H1 title stays clean
    const dupHeadingRe = new RegExp(`^##\\s+${className}\\s*\\n`, 'm');
    body = body.replace(dupHeadingRe, '');

    // Escape stray single-line HTML-like angle brackets inside plain prose only where needed?
    // Standard markdown (.md) handles <code> and <a name="..."> cleanly in Astro remark.
    const description = CLASS_DESCRIPTIONS[className] || `API reference for ${className}.`;
    const isLegacy = className === 'SipaComponent';
    const legacyBanner = isLegacy
        ? `\n:::caution[Legacy API]\n\`SipaComponent\` remains supported for existing projects, but **[\`SipaElement\`](/docs/api/sipaelement/)** is recommended for new development. See the [Migration Guide](/docs/guides/elements/migration-from-sipa-component/).\n:::\n`
        : '';

    const frontmatter = [
        '---',
        `title: ${className}`,
        `description: "${description.replace(/"/g, '\\"')}"`,
        '---',
        '',
    ].join('\n');

    const output = `${frontmatter}${legacyBanner}\n${body.trim()}\n`;
    fs.writeFileSync(path.join(TARGET_DIR, filename), output, 'utf8');
}

console.log(`Synced ${sourceFiles.length} API docs from ${SOURCE_DIR} -> ${TARGET_DIR}`);
