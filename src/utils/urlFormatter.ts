const MAX_RADIO_LABEL_LENGTH = 48;

/**
 * Safely decodes a single URL path segment, falling back cleanly if the
 * segment contains malformed percent-encoding (e.g., "%E0%A4%A" or "%ZZ").
 */
function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    // Strip broken percent sequences safely instead of throwing
    return segment.replace(/%(?![0-9A-Fa-f]{2})/g, ' ');
  }
}

/**
 * Formats an arbitrary browser pathname into a clean, safe, human-readable
 * string for the analog radio display without using raw HTML or a preset list.
 *
 * Examples:
 * - "/lost-frequency-92841" -> "LOST FREQUENCY 92841"
 * - "/unknown_station/" -> "UNKNOWN STATION"
 * - "/sector-7/broken-relay/log_4" -> "SECTOR 7 / BROKEN RELAY / LOG 4"
 */
export function formatPathForRadio(pathname: string): {
  display: string;
  fullText: string;
  truncated: boolean;
} {
  const trimmed = pathname.replace(/^\/+|\/+$/g, '');
  if (!trimmed) {
    return {
      display: 'UNKNOWN FREQUENCY',
      fullText: 'UNKNOWN FREQUENCY',
      truncated: false,
    };
  }

  const segments = trimmed
    .split('/')
    .map((segment) =>
      safeDecodeSegment(segment)
        // Remove control characters for safe rendering
        .replace(/[\u0000-\u001F\u007F]/g, '')
        // Convert hyphens, underscores, and pluses into readable spaces
        .replace(/[-_+]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean);

  if (segments.length === 0) {
    return {
      display: 'UNKNOWN FREQUENCY',
      fullText: 'UNKNOWN FREQUENCY',
      truncated: false,
    };
  }

  const joined = segments.join(' / ').toUpperCase();
  if (joined.length <= MAX_RADIO_LABEL_LENGTH) {
    return {
      display: joined,
      fullText: joined,
      truncated: false,
    };
  }

  return {
    display: `${joined.slice(0, MAX_RADIO_LABEL_LENGTH - 1).trimEnd()}…`,
    fullText: joined,
    truncated: true,
  };
}

const LOST_PREFIXES = [
  'forgotten',
  'lost',
  'silent',
  'drifting',
  'broken',
  'hollow',
  'dead',
  'uncharted',
  'abandoned',
  'distant',
  'phantom',
  'midnight',
];

const LOST_NOUNS = [
  'transmission',
  'frequency',
  'relay',
  'signal',
  'station',
  'carrier',
  'beacon',
  'channel',
  'outpost',
  'static',
  'wavelength',
  'corridor',
];

/**
 * Generates a realistic, varied nonexistent URL path for "GET LOST FURTHER".
 * Always produces a genuinely unmapped path that differs from the current one.
 */
export function generateRandomLostPath(currentPathname = ''): string {
  for (let attempt = 0; attempt < 5; attempt++) {
    const prefix = LOST_PREFIXES[Math.floor(Math.random() * LOST_PREFIXES.length)];
    const noun = LOST_NOUNS[Math.floor(Math.random() * LOST_NOUNS.length)];
    const code = Math.floor(1000 + Math.random() * 90000);
    const includeSector = Math.random() > 0.65;
    const candidate = includeSector
      ? `/sector-${Math.floor(1 + Math.random() * 19)}/${prefix}-${noun}-${code}`
      : `/${prefix}-${noun}-${code}`;

    if (candidate !== currentPathname) {
      return candidate;
    }
  }
  return `/lost-frequency-${Date.now().toString().slice(-5)}`;
}
