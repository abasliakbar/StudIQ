import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanupLegacyStudyStorage } from '../src/utils/legacyStudyStorageCleanup.ts';

function memoryStorage() {
  const values = new Map<string,string>([
    ['studiq-subjects','[]'],['studiq-tasks','[]'],
    ['studiq.v1.subjects','[]'],['studiq.v1.tasks','[]'],['studiq.v1.profile','{}'],
    ['studiq.v1.habits','[]'],['studiq.v1.habit-completions','[]'],
    ['studiq.v1.local-owner','user-1'],['studiq.v1.migration-pending.user-1','user-1'],
    ['sb-project-auth-token','session'],['unrelated','keep'],
  ]);
  return {
    values,
    get length() { return values.size; },
    key(index:number) { return [...values.keys()][index] ?? null; },
    removeItem(key:string) { values.delete(key); },
  };
}

test('legacy cleanup removes only StudIQ-owned study keys and keeps auth session',()=>{
  const storage=memoryStorage();
  cleanupLegacyStudyStorage(storage);
  assert.equal(storage.values.has('studiq.v1.subjects'),false);
  assert.equal(storage.values.has('studiq-subjects'),false);
  assert.equal(storage.values.has('studiq-tasks'),false);
  assert.equal(storage.values.has('studiq.v1.migration-pending.user-1'),false);
  assert.equal(storage.values.get('sb-project-auth-token'),'session');
  assert.equal(storage.values.get('unrelated'),'keep');
});
