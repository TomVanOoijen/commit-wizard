import { CommitAnswers } from './types.js';
import { normalizeSubject } from './utils.js';

/**
 * Formats the commit message based on the answers provided.
 */
export function formatCommitMessage(answers: CommitAnswers): string {
  const { type, scope, subject, body, deskTicket, deskTicketBody, issues } = answers;
  
  // Header: <type>(<scope>): <subject>
  let header = type;
  if (scope) {
    header += `(${scope})`;
  }
  header += `: ${normalizeSubject(subject)}`;
  
  const sections: string[] = [header];
  
  // Body
  if (body) {
    sections.push(body.trim());
  }

  // Desk ticket Footer
  if (deskTicket && deskTicketBody) {
    sections.push(`(${deskTicketBody.trim()})`);
  }
  
  // Issues Footer
  if (issues) {
    sections.push(issues.trim());
  }
  
  return sections.join(' ');
}
