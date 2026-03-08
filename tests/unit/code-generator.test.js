const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { generateCode } = require('../../src/utils/code-generator');

describe('code-generator', () => {
  it('generates a 6-character code by default', () => {
    const code = generateCode();
    assert.equal(code.length, 6);
  });

  it('generates a code with custom length', () => {
    const code = generateCode(10);
    assert.equal(code.length, 10);
  });

  it('uses only allowed characters', () => {
    const allowed = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let i = 0; i < 100; i++) {
      const code = generateCode();
      for (const ch of code) {
        assert.ok(allowed.includes(ch), `unexpected character: ${ch}`);
      }
    }
  });

  it('excludes ambiguous characters O, 0, I, 1', () => {
    const codes = Array.from({ length: 500 }, () => generateCode()).join('');
    assert.ok(!codes.includes('O'), 'should not contain O');
    assert.ok(!codes.includes('0'), 'should not contain 0');
    assert.ok(!codes.includes('I'), 'should not contain I');
    assert.ok(!codes.includes('1'), 'should not contain 1');
  });

  it('generates different codes (not all identical)', () => {
    const codes = new Set(Array.from({ length: 20 }, () => generateCode()));
    assert.ok(codes.size > 1, 'expected at least 2 unique codes out of 20');
  });
});
