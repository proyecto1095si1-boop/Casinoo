import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { hashToken } from './auth.service';

test('session tokens are stored as sha256 hashes', () => {
  assert.equal(hashToken('token-1'), createHash('sha256').update('token-1').digest('hex'));
  assert.notEqual(hashToken('token-1'), hashToken('token-2'));
});
