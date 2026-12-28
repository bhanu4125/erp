const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const schema = path.join(root, "prisma", "schema.prisma");
if (!fs.existsSync(schema)) {
  process.exit(0);
}

const prismaCli = path.join(root, "node_modules", "prisma", "build", "index.js");
if (!fs.existsSync(prismaCli)) {
  process.exit(0);
}

const result = spawnSync(process.execPath, [prismaCli, "generate"], {
  stdio: "inherit",
  cwd: root,
});
process.exit(result.status ?? 1);
