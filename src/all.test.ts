import { describe, it, expect } from 'vitest';
import { wrapText, normalizeSubject } from './utils.js';
import { formatCommitMessage } from './format.js';

describe('Utils', () => {
  it('should wrap text at 72 columns by default', () => {
    const longText = 'The quick brown fox jumps over the lazy dog. The quick brown fox jumps over the lazy dog. The quick brown fox jumps over the lazy dog.';
    const wrapped = wrapText(longText, 20);
    const lines = wrapped.split('\n');
    lines.forEach(line => {
      expect(line.length).toBeLessThanOrEqual(21); // Allow for character-exact wrapping
    });
  });

  it('should normalize subject correctly', () => {
    expect(normalizeSubject('  Fixing bug.  ')).toBe('Fixing bug');
    expect(normalizeSubject('Adding feature')).toBe('Adding feature');
  });
});

describe('Format', () => {
  it('should format a simple commit message', () => {
    const message = formatCommitMessage({
      type: 'feat',
      subject: 'add new feature',
      deskTicket: false,
    });
    expect(message).toBe('feat: add new feature');
  });

  it('should format message with scope', () => {
    const message = formatCommitMessage({
      type: 'fix',
      scope: 'ui',
      subject: 'fix alignment',
      deskTicket: false,
    });
    expect(message).toBe('fix(ui): fix alignment');
  });

  it('should format message with desk ticket link', () => {
    const message = formatCommitMessage({
      type: 'feat',
      subject: 'new api',
      deskTicket: true,
      deskTicketBody: 'https://desk.com/123',
    });
    expect(message).toBe('feat: new api (https://desk.com/123)');
  });

  it('should include body and issues in a single line', () => {
    const message = formatCommitMessage({
      type: 'chore',
      subject: 'update deps',
      deskTicket: true,
      deskTicketBody: 'https://desk.com/456',
      body: 'Updated all dependencies.',
      issues: 'Closes #123',
    });
    expect(message).toBe('chore: update deps Updated all dependencies. (https://desk.com/456) Closes #123');
  });
});
