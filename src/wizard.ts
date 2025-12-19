import { 
  select, 
  input, 
  confirm, 
  editor 
} from '@inquirer/prompts';
import pc from 'picocolors';
import { Config, CommitAnswers } from './types.js';
import { getPackageName, getWorkspacePackages } from './git.js';
import { normalizeSubject } from './utils.js';

export async function runWizard(config: Config): Promise<CommitAnswers> {
  // A. Type
  const type = await select({
    message: 'Select the type of change that you\'re committing:',
    choices: config.types,
  });

  // B. Scope
  let scopeSuggestions: string[] = [];
  if (config.scopes === 'auto') {
    const pkgName = await getPackageName();
    if (pkgName) scopeSuggestions.push(pkgName);
    const workspaces = await getWorkspacePackages();
    scopeSuggestions.push(...workspaces);
    // Unique and limited suggestions
    scopeSuggestions = [...new Set(scopeSuggestions)].slice(0, 10);
  } else if (Array.isArray(config.scopes)) {
    scopeSuggestions = config.scopes;
  }

  const scope = await input({
    message: `What is the scope of this change (e.g. component or file name): ${pc.dim(scopeSuggestions.length > 0 ? `(suggestions: ${scopeSuggestions.join(', ')})` : '(optional)')}`,
    validate: (val) => {
      if (config.requireScope && !val) return 'Scope is required';
      return true;
    }
  });

  // C. Subject
  const subject = await input({
    message: 'Write a short, imperative tense description of the change:',
    validate: (val) => {
      if (!val) return 'Subject is required';
      return true;
    },
    transformer: (val) => {
      const remaining = config.maxHeaderLength - val.length;
      const color = remaining < 0 ? pc.red : remaining < 10 ? pc.yellow : pc.green;
      return `${val} ${color(`(${remaining})`)}`;
    }
  });

  // D. Body
  const isBodyRequired = config.requireBodyForTypes.includes(type);
  const body = await input({
    message: `Provide a longer description of the change: ${pc.dim(isBodyRequired ? '(required)' : '(optional)')}`,
    validate: (val) => {
      if (isBodyRequired && !val) return 'Body is required for this commit type';
      return true;
    }
  });

  // E. Desk ticket link
  const deskTicket = await confirm({
    message: 'Would you like to add a Desk or Project ticket link?',
    default: true,
  });

  let deskTicketBody = '';
  if (deskTicket) {
    deskTicketBody = await input({
      message: 'Enter link (e.g. "https://desk.com/1234567890"):',
      validate: (val) => val.length > 0 || 'Link is required',
    });
  }

  return {
    type,
    scope: scope || undefined,
    subject,
    body: body || undefined,
    deskTicket,
    deskTicketBody: deskTicketBody || undefined,
  };
}

export async function confirmCommit(message: string): Promise<'confirm' | 'edit' | 'cancel'> {
  console.log(pc.cyan('\n--- Commit Message Preview ---'));
  console.log(pc.white(message));
  console.log(pc.cyan('-------------------------------\n'));

  const action = await select({
    message: 'Confirm commit?',
    choices: [
      { name: 'Yes, commit it!', value: 'confirm' },
      { name: 'Edit message in editor', value: 'edit' },
      { name: 'Cancel', value: 'cancel' },
    ],
  });

  return action as 'confirm' | 'edit' | 'cancel';
}
