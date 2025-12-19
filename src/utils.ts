/**
 * Wraps text at a specified column width.
 */
export function wrapText(text: string, width: number = 72): string {
  if (!text) return '';
  
  const lines = text.split('\n');
  return lines.map(line => {
    if (line.length <= width) return line;
    
    let result = '';
    let currentLine = line;
    
    while (currentLine.length > width) {
      let splitIndex = currentLine.lastIndexOf(' ', width);
      if (splitIndex === -1) splitIndex = width;
      
      result += currentLine.substring(0, splitIndex).trimEnd() + '\n';
      currentLine = currentLine.substring(splitIndex).trimStart();
    }
    
    result += currentLine;
    return result;
  }).join('\n');
}

/**
 * Truncates a string and adds an ellipsis if it exceeds max length.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Normalizes the subject: trimmed, no trailing period.
 */
export function normalizeSubject(subject: string): string {
  let result = subject.trim();
  if (result.endsWith('.')) {
    result = result.slice(0, -1);
  }
  return result;
}
