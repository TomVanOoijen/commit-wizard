#!/usr/bin/env node
import pc from 'picocolors';
import { isInsideWorkTree, getStagedFiles, getGitStatus, commit, commitWithEditor } from './git.js';
import { loadConfig } from './config.js';
import { runWizard, confirmCommit } from './wizard.js';
import { formatCommitMessage } from './format.js';
import { select } from '@inquirer/prompts';

async function main() {
  try {
    // 1. Check if inside git repo
    if (!(await isInsideWorkTree())) {
      console.error(pc.red('Error: Not a git repository (or any of the parent directories)'));
      process.exit(1);
    }

    // 2. Check for staged changes
    const stagedFiles = await getStagedFiles();
    if (stagedFiles.length === 0) {
      console.log(pc.yellow('Warning: No staged changes detected.'));
      const action = await select({
        message: 'What would you like to do?',
        choices: [
          { name: 'Continue anyway', value: 'continue' },
          { name: 'Show git status', value: 'status' },
          { name: 'Exit', value: 'exit' },
        ],
      });

      if (action === 'exit') {
        process.exit(0);
      } else if (action === 'status') {
        const status = await getGitStatus();
        console.log(status);
        process.exit(0);
      }
    }

    // Check for dry-run flag
    const isDryRun = process.argv.includes('--dry-run');

    // 3. Load config
    const config = await loadConfig();

    // 4. Run Wizard
    const answers = await runWizard(config);

    // 5. Format Message
    const message = formatCommitMessage(answers);

    if (isDryRun) {
      console.log(pc.cyan('\n--- Dry Run: Commit Message ---'));
      console.log(pc.white(message));
      console.log(pc.cyan('------------------------------\n'));
      process.exit(0);
    }

    // 6. Preview + Confirm
    const action = await confirmCommit(message);

    if (action === 'cancel') {
      console.log(pc.yellow('Commit cancelled.'));
      process.exit(0);
    }

    if (action === 'edit') {
      await commitWithEditor(message);
    } else {
      await commit(message);
    }

    console.log(pc.green('✔ Commit successful!'));
  } catch (err: any) {
    if (err.name === 'ExitPromptError') {
      console.log(pc.yellow('\nCancelled.'));
    } else {
      console.error(pc.red(`\nError: ${err.message}`));
      if (err.stderr) {
        console.error(pc.dim(err.stderr));
      }
    }
    process.exit(1);
  }
}

main();
