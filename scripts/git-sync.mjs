import { execSync } from "node:child_process";

const mode = process.argv[2] || "draft"; // "draft" | "live"
const customMsg = process.argv.slice(3).join(" ").trim();

function run(cmd, options = {}) {
  return execSync(cmd, { stdio: "inherit", ...options });
}

function capture(cmd) {
  return execSync(cmd, { encoding: "utf8" }).trim();
}

function hasRemoteOrigin() {
  try {
    return Boolean(capture("git remote get-url origin"));
  } catch {
    return false;
  }
}

function ensureBranch(branch) {
  try {
    capture(`git rev-parse --verify ${branch}`);
  } catch {
    run(`git branch ${branch}`);
  }
}

function commitWorkingTreeIfDirty(defaultMessage) {
  const status = capture("git status --porcelain");
  if (!status) return false;
  run("git add -A");
  const msg = (customMsg || defaultMessage).replace(/"/g, "'");
  run(`git commit -m "${msg}"`);
  return true;
}

if (mode !== "draft" && mode !== "live") {
  console.error('Usage: node scripts/git-sync.mjs <draft|live> ["commit message"]');
  process.exit(1);
}

const nowStamp = new Date().toISOString().slice(0, 16).replace("T", " ");
const startBranch = capture("git branch --show-current") || "draft";

if (mode === "draft") {
  if (startBranch !== "draft") {
    ensureBranch("draft");
    run("git checkout draft");
  }
  const committed = commitWorkingTreeIfDirty(`draft checkpoint (${nowStamp})`);
  console.log(
    committed
      ? "Committed changes to 'draft' branch."
      : "No uncommitted edits; 'draft' branch is up to date."
  );
  if (hasRemoteOrigin()) {
    run("git push -u origin draft");
    console.log("Pushed to origin/draft (Vercel build skipped per vercel.json).");
  } else {
    console.log(
      "Remote 'origin' is not set yet. Once you add GitHub origin, this will back up to 'draft' without building Vercel."
    );
  }
  process.exit(0);
}

// mode === "live"
console.log("Running production build check before publishing to 'main'...");
run("npm run build");

// Commit any remaining local changes onto draft first
ensureBranch("draft");
if (startBranch !== "draft") {
  run("git checkout draft");
}
commitWorkingTreeIfDirty(`ready for live (${nowStamp})`);

ensureBranch("main");
run("git checkout main");
run("git merge --no-edit draft");

if (hasRemoteOrigin()) {
  run("git push -u origin main");
  console.log("Pushed to origin/main -> Vercel live deploy triggered!");
} else {
  console.log(
    "Local 'main' updated and build passed! Add your GitHub repo with 'git remote add origin <URL>' then run 'npm run go-live' again."
  );
}

// Return safely to draft so future local edits never hit main by accident
run("git checkout draft");
console.log("Switched back to 'draft' for safe local editing.");
