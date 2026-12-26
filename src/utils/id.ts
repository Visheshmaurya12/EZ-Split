let idSequence = 0;

/**
 * Generates a collision-resistant unique ID with a readable prefix.
 */
export function generateUniqueId(prefix: string): string {
  idSequence = (idSequence + 1) % 10000;
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 7);
  const seqPart = idSequence.toString(36);
  return `${prefix}_${timestamp}_${randomPart}_${seqPart}`;
}

/**
 * Normalizes a name for case-insensitive, whitespace-trimmed comparison.
 */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

/**
 * Derives up to 2 uppercase initials from a person's name.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'M';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Formats a millisecond timestamp into a concise readable date (e.g. "26 Dec 2026").
 */
export function formatTimestampDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString();
  }
}
