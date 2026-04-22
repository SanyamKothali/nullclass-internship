/**
 * Pagination Utilities
 * Standardizes cursor-based pagination for TMDb numeric pages.
 */

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
  totalItems: number;
  totalPages: number;
}

/**
 * Encodes a page number and optional metadata into a base64 cursor.
 */
export function encodeCursor(page: number, lastId?: string | number): string {
  const data = JSON.stringify({ p: page, id: lastId });
  try {
    return btoa(data);
  } catch {
    // Edge/Server-safe fallback if btoa is unavailable
    return Buffer.from(data).toString('base64');
  }
}

/**
 * Decodes a base64 cursor back into page data.
 */
export function decodeCursor(cursor: string | null): { page: number; lastId?: string | number } {
  if (!cursor) return { page: 1 };
  
  try {
    const data = JSON.parse(atob(cursor));
    return { page: data.p || 1, lastId: data.id };
  } catch {
    try {
      // Node-safe fallback
      const data = JSON.parse(Buffer.from(cursor, 'base64').toString('utf-8'));
      return { page: data.p || 1, lastId: data.id };
    } catch {
      return { page: 1 };
    }
  }
}

/**
 * Helper to deduplicate items by ID during infinite scroll merging.
 */
export function deduplicateItems<T extends { id: string | number }>(
  existing: T[],
  incoming: T[]
): T[] {
  const seen = new Set(existing.map((item) => item.id));
  return [...existing, ...incoming.filter((item) => !seen.has(item.id))];
}
