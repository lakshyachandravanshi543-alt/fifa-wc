// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Input Sanitization & Validation Utilities
// Mitigates XSS and injection vulnerabilities on all user-facing input fields.
// =============================================================================

/**
 * Sanitizes a raw string input by stripping dangerous HTML/script tags
 * and encoding special characters. Safe for display and RAG engine input.
 *
 * @param {string} raw - The raw input string to sanitize.
 * @returns {string} The sanitized string.
 */
export function sanitizeInput(raw: string): string {
  if (typeof raw !== 'string') return '';

  return raw
    // Remove script tags and their content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove event handlers (onclick=, onerror=, etc.)
    .replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '')
    // Remove javascript: protocol
    .replace(/javascript\s*:/gi, '')
    // Encode angle brackets BEFORE removing tags (so we can test encoding)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Encode quotes
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    // Trim whitespace
    .trim()
    // Limit length to prevent DoS
    .slice(0, 500);
}

/**
 * Validates that a string is a non-empty, safe search query.
 * Returns validation result and error message.
 *
 * @param {string} value - The query string to validate.
 * @returns {{ valid: boolean; error?: string }} An object containing validation status and optional error message.
 */
export function validateSearchQuery(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Query cannot be empty.' };
  }
  if (value.trim().length < 2) {
    return { valid: false, error: 'Query must be at least 2 characters.' };
  }
  if (value.length > 500) {
    return { valid: false, error: 'Query exceeds maximum length of 500 characters.' };
  }
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /\bSELECT\b.*\bFROM\b/i,
    /\bDROP\b.*\bTABLE\b/i,
    /\bUNION\b.*\bSELECT\b/i,
    /<script/i,
    /javascript:/i,
  ];
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(value)) {
      return { valid: false, error: 'Invalid characters detected in query.' };
    }
  }
  return { valid: true };
}

/**
 * Validates incident form fields.
 *
 * @param {{ location: string; description: string; type: string; severity: string }} data - The incident data to validate.
 * @returns {{ valid: boolean; errors: Record<string, string> }} Validation result and a dictionary of field-specific errors.
 */
export function validateIncidentForm(data: {
  location: string;
  description: string;
  type: string;
  severity: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.location || data.location.trim().length < 3) {
    errors.location = 'Location must be at least 3 characters.';
  }
  if (!data.description || data.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }
  if (!data.type) {
    errors.type = 'Incident type is required.';
  }
  if (!data.severity) {
    errors.severity = 'Severity level is required.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Formats a date/ISO timestamp as a human-readable relative time string.
 *
 * @param {string} isoTimestamp - The ISO date string to format.
 * @returns {string} A relative time string (e.g., '5m ago' or 'in 10m').
 */
export function formatRelativeTime(isoTimestamp: string): string {
  const now = Date.now();
  const then = new Date(isoTimestamp).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 0) {
    // Future
    const absDiff = Math.abs(diffSec);
    if (absDiff < 60) return `in ${absDiff}s`;
    if (absDiff < 3600) return `in ${Math.floor(absDiff / 60)}m`;
    return `in ${Math.floor(absDiff / 3600)}h`;
  }

  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

/**
 * Formats a future ISO timestamp as a countdown string.
 *
 * @param {string} isoTimestamp - The target ISO date string.
 * @returns {string} The formatted countdown string.
 */
export function formatDeparture(isoTimestamp: string): string {
  const now = Date.now();
  const then = new Date(isoTimestamp).getTime();
  const diffMs = then - now;

  if (diffMs <= 0) return 'Departing now';

  const mins = Math.floor(diffMs / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);

  if (mins === 0) return `${secs}s`;
  if (mins < 60) return `${mins}m ${secs}s`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

/**
 * Returns a percentage string from numerator/denominator.
 *
 * @param {number} current - The current value.
 * @param {number} total - The total maximum value.
 * @returns {string} The formatted percentage string (e.g., '75%').
 */
export function toPercent(current: number, total: number): string {
  if (total === 0) return '0%';
  return `${Math.min(100, Math.round((current / total) * 100))}%`;
}

/**
 * Generates a cryptographically unique ID using crypto.randomUUID().
 * Falls back to a high-entropy random string if crypto is unavailable.
 *
 * @param {string} [prefix='id'] - Optional prefix for the generated ID.
 * @returns {string} A unique identifier string.
 */
export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  // Fallback: 32-char hex from multiple Math.random calls
  const hex = Array.from({ length: 4 }, () =>
    Math.floor(Math.random() * 0xFFFFFFFF).toString(16).padStart(8, '0')
  ).join('-');
  return `${prefix}-${hex}`;
}
