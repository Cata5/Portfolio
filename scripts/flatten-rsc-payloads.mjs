import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

// Next 16's static export writes the dynamic-route RSC payload as
// projects/<slug>/__next.projects/$d$slug/__PAGE__.txt. The client router
// requests it as projects/<slug>/__next.projects.$d$slug.__PAGE__.txt, so
// copy the payload to the flat name the browser and GitHub Pages expect.
const root = path.resolve('out/projects');
if (!existsSync(root)) process.exit(0);

let copied = 0;
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith('__next')) continue;
  const dir = path.join(root, entry.name);
  const nested = path.join(dir, '__next.projects', '$d$slug', '__PAGE__.txt');
  if (!existsSync(nested)) continue;
  copyFileSync(nested, path.join(dir, '__next.projects.$d$slug.__PAGE__.txt'));
  copied += 1;
}
console.log(`[rsc] flattened ${copied} project prefetch payload(s)`);