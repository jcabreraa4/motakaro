import { bundle } from '@remotion/bundler';
import { addBundleToSandbox, createSandbox } from '@remotion/vercel';
import { Sandbox, Snapshot } from '@vercel/sandbox';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

import { sandboxName } from '@workspace/videos/utils/video-sandbox';

const src = path.join(import.meta.dirname, '../src');

// Bundle Scenes
const bundleDir = await bundle({
  entryPoint: path.join(src, 'render.tsx'),
  rspack: true,
  bundlerOverride: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...config.resolve?.alias, '@workspace/videos': src } } })
});

// Same Files, Same Version
const hash = createHash('sha256');
const files = await readdir(bundleDir, { recursive: true, withFileTypes: true });
for (const file of files.filter((file) => file.isFile()).sort((a, b) => a.name.localeCompare(b.name))) hash.update(await readFile(path.join(file.parentPath, file.name)));
const version = hash.digest('hex').slice(0, 16);

const current = await Sandbox.get({ name: sandboxName }).catch(() => null);
if (current?.tags?.version === version) {
  console.log(`${sandboxName} already has ${version}`);
  process.exit();
}

// Install Chrome and Scenes
const sandbox = await createSandbox();
await addBundleToSandbox({ sandbox, bundleDir });
const { snapshotId } = await sandbox.snapshot({ expiration: 0 });

// Created Only Once
const target = current ?? (await Sandbox.create({ name: sandboxName, resources: { vcpus: 4 }, snapshotExpiration: 0 }));
if (!current) await target.stop();

// Replace the Previous One
const previousId = target.currentSnapshotId;
await target.update({ tags: { version }, currentSnapshotId: snapshotId });
if (previousId) await (await Snapshot.get({ snapshotId: previousId })).delete();
console.log(`${sandboxName} prepared with ${version}`);
