/**
 * 构建并上传站点到 ECS 的 /home/fys-pages。
 *
 * 手动部署：
 *   npm run deploy:ecs
 *   node scripts/deploy-ecs.mjs --skip-build
 *   node scripts/deploy-ecs.mjs --dry-run
 *
 * 环境变量（均可省略，默认值与参考项目的部署脚本一致）：
 *   SERVER_IP       ECS 公网 IP，默认 8.137.34.240
 *   SERVER_USER     SSH 用户，默认 root
 *   SERVER_PORT     SSH 端口，默认 22
 *   SSH_KEY_PATH    私钥路径，默认 ~/.ssh/id_rsa_ali_ecs
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const TARGET_DIR = "/home/fys-pages";
const KNOWN_FLAGS = new Set(["--skip-build", "--dry-run"]);
const unknownFlags = process.argv.slice(2).filter((flag) => !KNOWN_FLAGS.has(flag));

const skipBuild = process.argv.includes("--skip-build");
const dryRun = process.argv.includes("--dry-run");

const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
};

const info = (message) => console.log(`${colors.green}[INFO]${colors.reset} ${message}`);
const fail = (message) => {
  console.error(`${colors.red}[ERROR]${colors.reset} ${message}`);
  process.exit(1);
};

function expandHome(value) {
  if (value === "~") return homedir();
  if (value.startsWith("~/")) return resolve(homedir(), value.slice(2));
  return value;
}

function shellQuote(value) {
  return `'${String(value).replaceAll("'", "'\\''")}'`;
}

const config = {
  serverIp: process.env.SERVER_IP || "8.137.34.240",
  serverUser: process.env.SERVER_USER || "root",
  serverPort: process.env.SERVER_PORT || "22",
  sshKeyPath: expandHome(process.env.SSH_KEY_PATH || "~/.ssh/id_rsa_ali_ecs"),
  targetDir: TARGET_DIR,
  localDist: resolve(ROOT, "dist"),
};

function validateConfig() {
  if (unknownFlags.length > 0) {
    fail(`不支持的参数：${unknownFlags.join(", ")}。可用参数：--skip-build、--dry-run`);
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(config.serverIp)) {
    fail("SERVER_IP 格式不正确，请填写主机名或 IPv4 地址");
  }
  if (!/^[A-Za-z0-9._-]+$/.test(config.serverUser)) {
    fail("SERVER_USER 只能包含字母、数字、点、下划线和连字符");
  }
  if (!/^\d+$/.test(config.serverPort) || Number(config.serverPort) < 1 || Number(config.serverPort) > 65535) {
    fail("SERVER_PORT 必须是 1 到 65535 之间的整数");
  }
  if (!config.sshKeyPath) {
    fail("SSH_KEY_PATH 不能为空");
  }
}

function verifyLocalDist() {
  for (const entry of ["index.html", ".nojekyll", "assets"]) {
    if (!existsSync(resolve(config.localDist, entry))) {
      fail(`构建产物不完整：缺少 ${resolve(config.localDist, entry)}。请先执行 npm run build，勿同时使用 --skip-build`);
    }
  }
}

function main() {
  validateConfig();

  if (!skipBuild) {
    info("构建站点（npm run build）...");
    execFileSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit" });
  }

  verifyLocalDist();

  if (!dryRun && !existsSync(config.sshKeyPath)) {
    fail(`SSH 私钥不存在：${config.sshKeyPath}`);
  }

  const remote = `${config.serverUser}@${config.serverIp}`;
  const sshOptions = [
    "-o",
    "BatchMode=yes",
    "-o",
    "StrictHostKeyChecking=accept-new",
    "-o",
    "IdentitiesOnly=yes",
    "-i",
    config.sshKeyPath,
    "-p",
    config.serverPort,
  ];
  const remoteShell = ["ssh", ...sshOptions].map(shellQuote).join(" ");
  const rsyncArgs = [
    "-avz",
    "--delete",
    "-e",
    remoteShell,
    `${config.localDist}/`,
    `${remote}:${config.targetDir}/`,
  ];

  if (dryRun) {
    info(`[DRY RUN] 将把 ${config.localDist}/ 同步到 ${remote}:${config.targetDir}/`);
    console.log(`[DRY RUN] rsync -avz --delete <dist>/ ${remote}:${config.targetDir}/`);
    info("本地配置与构建产物校验通过；未连接 ECS，也没有写入任何远端文件。");
    return;
  }

  info(`确保远端目录存在：${remote}:${config.targetDir}`);
  execFileSync("ssh", [...sshOptions, remote, `mkdir -p ${shellQuote(config.targetDir)}`], {
    stdio: "inherit",
  });

  info(`部署到 ${remote}:${config.targetDir} ...`);
  execFileSync("rsync", rsyncArgs, { stdio: "inherit" });

  info("校验远端入口文件...");
  execFileSync(
    "ssh",
    [
      ...sshOptions,
      remote,
      `test -s ${shellQuote(`${config.targetDir}/index.html`)} && test -f ${shellQuote(`${config.targetDir}/.nojekyll`)} && test -d ${shellQuote(`${config.targetDir}/assets`)}`,
    ],
    { stdio: "inherit" },
  );

  info(`部署完成：${remote}:${config.targetDir}`);
}

try {
  main();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
