export type CommitType = {
  value: string;
  name: string;
  description: string;
};

export interface Config {
  types: CommitType[];
  maxHeaderLength: number;
  scopes: string[] | 'auto';
  requireScope: boolean;
  requireBodyForTypes: string[];
  issuePatterns?: string[];
  addEmoji: boolean;
}

export interface CommitAnswers {
  type: string;
  scope?: string;
  subject: string;
  body?: string;
  deskTicket: boolean;
  deskTicketBody?: string;
  issues?: string;
}

export const DEFAULT_TYPES: CommitType[] = [
  { value: 'feat', name: 'feat:     A new feature', description: 'A new feature' },
  { value: 'fix', name: 'fix:      A bug fix', description: 'A bug fix' },
  { value: 'docs', name: 'docs:     Documentation only changes', description: 'Documentation only changes' },
  { value: 'style', name: 'style:    Changes that do not affect the meaning of the code', description: 'Changes that do not affect the meaning of the code' },
  { value: 'refactor', name: 'refactor: A code change that neither fixes a bug nor adds a feature', description: 'A code change that neither fixes a bug nor adds a feature' },
  { value: 'perf', name: 'perf:     A code change that improves performance', description: 'A code change that improves performance' },
  { value: 'test', name: 'test:     Adding missing tests or correcting existing tests', description: 'Adding missing tests or correcting existing tests' },
  { value: 'build', name: 'build:    Changes that affect the build system or external dependencies', description: 'Changes that affect the build system or external dependencies' },
  { value: 'ci', name: 'ci:       Changes to our CI configuration files and scripts', description: 'Changes to our CI configuration files and scripts' },
  { value: 'chore', name: 'chore:    Other changes that don\'t modify src or test files', description: 'Other changes that don\'t modify src or test files' },
  { value: 'revert', name: 'revert:   Reverts a previous commit', description: 'Reverts a previous commit' },
];

export const DEFAULT_CONFIG: Config = {
  types: DEFAULT_TYPES,
  maxHeaderLength: 72,
  scopes: 'auto',
  requireScope: false,
  requireBodyForTypes: [],
  addEmoji: false,
};
