import test from 'node:test';
import assert from 'node:assert/strict';
import { readSubjects, readTasks, STORAGE_KEYS, writeSubjects, writeTasks } from '../src/utils/storage.ts';
import type { Subject, Task } from '../src/types/study.ts';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('storage reads empty arrays on fresh or corrupted storage', () => {
  const mem = createMemoryStorage();
  assert.deepEqual(readSubjects(mem), []);
  assert.deepEqual(readTasks(mem), []);

  mem.setItem(STORAGE_KEYS.SUBJECTS, '{invalid json');
  mem.setItem(STORAGE_KEYS.TASKS, JSON.stringify([{ id: '', title: 123 }]));
  assert.deepEqual(readSubjects(mem), []);
  assert.deepEqual(readTasks(mem), []);
});

test('storage round-trips valid subjects and tasks while filtering invalid entries', () => {
  const mem = createMemoryStorage();
  const subjects: Subject[] = [
    { id: 's1', name: 'Linear Algebra', color: '#6366f1', createdAt: '2026-12-05T00:00:00.000Z' },
  ];
  const tasks: Task[] = [
    {
      id: 't1',
      title: 'Review eigenvalues',
      subjectId: 's1',
      dueDate: '2026-12-05',
      completed: true,
      completedDate: '2026-12-05',
      createdAt: '2026-12-05T00:00:00.000Z',
    },
  ];

  writeSubjects(subjects, mem);
  writeTasks(tasks, mem);

  assert.deepEqual(readSubjects(mem), subjects);
  assert.deepEqual(readTasks(mem), tasks);
});
