const LEGACY_STUDY_KEYS = [
  'studiq-subjects',
  'studiq-tasks',
  'studiq.v1.subjects',
  'studiq.v1.tasks',
  'studiq.v1.profile',
  'studiq.v1.habits',
  'studiq.v1.habit-completions',
  'studiq.v1.local-owner',
] as const;

/** Removes only keys previously owned by StudIQ's local study store. */
export function cleanupLegacyStudyStorage(storage?: Pick<Storage, 'length' | 'key' | 'removeItem'>): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return;
    for (const key of LEGACY_STUDY_KEYS) target.removeItem(key);
    const obsoleteKeys: string[] = [];
    for (let index = 0; index < target.length; index += 1) {
      const key = target.key(index);
      if (key?.startsWith('studiq.v1.migration-pending.')) obsoleteKeys.push(key);
    }
    for (const key of obsoleteKeys) target.removeItem(key);
  } catch {
    // Storage may be unavailable or blocked; no study data is written here.
  }
}
