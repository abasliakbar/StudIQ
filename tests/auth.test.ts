import assert from 'node:assert/strict';
import test from 'node:test';
import { hasSupabaseSessionHash, isRecoveryRedirect, isSupabaseAuthCallback, resolveAuthRoute } from '../src/utils/authRouting.ts';

test('protected routes wait for restored session before choosing a destination', () => {
  assert.equal(resolveAuthRoute('loading', false), 'loading');
  assert.equal(resolveAuthRoute('loading', true), 'loading');
});

test('protected routes send signed-out users to login and allow signed-in users into the app', () => {
  assert.equal(resolveAuthRoute('unauthenticated', false), 'redirect-login');
  assert.equal(resolveAuthRoute('unauthenticated', true), 'show-auth');
  assert.equal(resolveAuthRoute('authenticated', false), 'show-app');
  assert.equal(resolveAuthRoute('authenticated', true), 'redirect-app');
});

test('password recovery redirects are recognized from query and fragment URLs', () => {
  assert.equal(isRecoveryRedirect('?type=recovery', ''), true);
  assert.equal(isRecoveryRedirect('', '#access_token=token&type=recovery'), true);
  assert.equal(isRecoveryRedirect('?code=confirmation', ''), false);
});

test('OAuth callbacks remain in the loading route while Supabase exchanges callback credentials', () => {
  assert.equal(isSupabaseAuthCallback('?code=pkce-code', ''), true);
  assert.equal(isSupabaseAuthCallback('', '#access_token=access&refresh_token=refresh'), true);
  assert.equal(hasSupabaseSessionHash('#access_token=access&refresh_token=refresh'), true);
  assert.equal(hasSupabaseSessionHash('#section=tasks'), false);
  assert.equal(isSupabaseAuthCallback('?error=access_denied', ''), true);
  assert.equal(isSupabaseAuthCallback('', ''), false);
  assert.equal(resolveAuthRoute('loading', false), 'loading');
});
