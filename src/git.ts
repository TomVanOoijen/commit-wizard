import { execa } from 'execa';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function isInsideWorkTree(): Promise<boolean> {
  try {
    const { stdout } = await execa('git', ['rev-parse', '--is-inside-work-tree']);
    return stdout.trim() === 'true';
  } catch {
    return false;
  }
}

export async function getStagedFiles(): Promise<string[]> {
  try {
    const { stdout } = await execa('git', ['diff', '--cached', '--name-only']);
    return stdout.trim() ? stdout.trim().split('\n') : [];
  } catch {
    return [];
  }
}

export async function getGitStatus(): Promise<string> {
  const { stdout } = await execa('git', ['status']);
  return stdout;
}

export async function commit(message: string, extraArgs: string[] = []): Promise<void> {
  const messageLines = message.split('\n\n');
  const args = ['commit'];
  
  for (const line of messageLines) {
    args.push('-m', line);
  }
  
  if (extraArgs.length > 0) {
    args.push(...extraArgs);
  }
  
  await execa('git', args, { stdio: 'inherit' });
}

export async function commitWithEditor(message: string): Promise<void> {
  const gitDir = (await execa('git', ['rev-parse', '--git-dir'])).stdout.trim();
  const commitMsgFile = path.join(gitDir, 'COMMIT_EDITMSG');
  
  await fs.writeFile(commitMsgFile, message);
  
  await execa('git', ['commit', '-e', '-F', commitMsgFile], { stdio: 'inherit' });
}

export async function getPackageName(): Promise<string | undefined> {
  try {
    const content = await fs.readFile('package.json', 'utf-8');
    const pkg = JSON.parse(content);
    return pkg.name;
  } catch {
    return undefined;
  }
}

export async function getWorkspacePackages(): Promise<string[]> {
  // Simple check for monorepo packages (supports basic patterns)
  const packages: string[] = [];
  try {
    // Try to find packages in common monorepo structures
    const dirs = ['packages', 'apps', 'libs'];
    for (const dir of dirs) {
      try {
        const subdirs = await fs.readdir(dir);
        for (const subdir of subdirs) {
          const stat = await fs.stat(path.join(dir, subdir));
          if (stat.isDirectory()) {
            packages.push(subdir);
          }
        }
      } catch {
        // Ignore if directory doesn't exist
      }
    }
  } catch {
    // Ignore errors
  }
  return packages;
}
