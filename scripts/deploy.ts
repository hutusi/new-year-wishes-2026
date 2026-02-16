import { $ } from "bun";
import { parseArgs } from "util";

const { values } = parseArgs({
  args: Bun.argv,
  options: {
    host: { type: "string", short: "h" },
    user: { type: "string", short: "u" },
    password: { type: "string", short: "p" },
    help: { type: "boolean" },
  },
  strict: true,
  allowPositionals: true,
});

if (values.help || !values.host || !values.user || !values.password) {
  console.log(`
Usage: bun run deploy -- [options]

Options:
  -h, --host      Remote server IP or hostname
  -u, --user      SSH username
  -p, --password  SSH password
  --help          Display this help message
  `);
  process.exit(0);
}

const { host, user, password } = values;
const remotePath = "/var/www/hutusi/2026";

try {
  console.log(`🚀 Starting deployment to ${host}...`);

  console.log("🏗️  Building the static export...");
  await $`bun run build`;

  console.log(`📁 Ensuring remote directory ${remotePath} exists...`);
  await $`sshpass -p ${password} ssh -o StrictHostKeyChecking=no ${user}@${host} "mkdir -p ${remotePath}"`;

  console.log(`📦 Syncing files to ${remotePath}...`);
  await $`sshpass -p ${password} rsync -avz --delete -e "ssh -o StrictHostKeyChecking=no" out/ ${user}@${host}:${remotePath}`;

  console.log("\n✅ Deployment successful!");
  console.log(`Visit your site at: https://hutusi.com/2026`);
} catch (error) {
  console.error("\n❌ Deployment failed:");
  console.error(error);
  process.exit(1);
}
