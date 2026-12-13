import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPromptPayPayload, formatPromptPayId } from '../client/src/lib/promptpay.js';
import {
  evaluateSlipOcr,
  formatPromptPayDisplay,
  matchesPromptPayAccount,
} from '../server/services/lineService.js';

function verifyEmvCrc16(payload) {
  const body = payload.slice(0, -4);
  const expectedCrc = payload.slice(-4);
  let crc = 0xffff;
  for (let i = 0; i < body.length; i += 1) {
    crc ^= body.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  const actualCrc = crc.toString(16).toUpperCase().padStart(4, '0');
  return actualCrc === expectedCrc;
}

test('PromptPay EMVCo payload generation for 0614107730 and 500 THB', () => {
  assert.equal(formatPromptPayId('0614107730'), '061-410-7730');
  assert.equal(formatPromptPayDisplay('0614107730'), '061-410-7730');

  const payload = buildPromptPayPayload('0614107730', 500);
  assert.ok(payload.startsWith('00020101021229370016A00000067701011101130066614107730'));
  assert.ok(payload.includes('5303764'));
  assert.ok(payload.includes('5406500.00'));
  assert.ok(payload.includes('5802TH'));
  assert.equal(verifyEmvCrc16(payload), true);
});

test('matchesPromptPayAccount accepts exact and Thai masked formats for 0614107730', () => {
  for (const exact of ['0614107730', '061-410-7730', '+66 61 410 7730', '0066614107730']) {
    const res = matchesPromptPayAccount(exact, '0614107730');
    assert.equal(res.matched, true, `Expected exact match for ${exact}`);
    assert.equal(res.matchType, 'EXACT');
  }

  for (const maskedPos of ['xxx-xxx-7730', '061-xxx-7730', '***-***-7730', '•••-•••-7730']) {
    const res = matchesPromptPayAccount(maskedPos, '0614107730');
    assert.equal(res.matched, true, `Expected positional masked match for ${maskedPos}`);
    assert.equal(res.matchType, 'MASKED_POSITIONAL');
  }

  const suffixRes = matchesPromptPayAccount('xxx7730', '0614107730');
  assert.equal(suffixRes.matched, true);
  assert.equal(suffixRes.matchType, 'MASKED_SUFFIX');

  for (const bad of ['xxx-xxx-1234', '061-410-7731', 'xxx-xxx-xxxx', '7730', '']) {
    const res = matchesPromptPayAccount(bad, '0614107730');
    assert.equal(res.matched, false, `Expected mismatch for ${bad}`);
  }
});

test('evaluateSlipOcr requires valid slip, matched PromptPay 0614107730, and amount >= 500', () => {
  const okEval = evaluateSlipOcr(
    {
      isSlip: true,
      amount: 500,
      bankName: 'KBank',
      transRef: 'TX123456',
      dateTime: '2026-12-13T09:00',
      senderName: 'Somchai',
      receiverName: 'Itthirat',
      receiverAccount: 'xxx-xxx-7730',
      isPromptPay: true,
      memo: 'FH-2612-ABCDEF',
    },
    '0614107730',
    500
  );
  assert.equal(okEval.promptPayMatched, true);
  assert.equal(okEval.amountMatched, true);
  assert.equal(okEval.verifiedForAdminReview, true);

  const wrongAcct = evaluateSlipOcr(
    { isSlip: true, amount: 500, receiverAccount: 'xxx-xxx-9999' },
    '0614107730',
    500
  );
  assert.equal(wrongAcct.promptPayMatched, false);
  assert.equal(wrongAcct.verifiedForAdminReview, false);

  const shortAmt = evaluateSlipOcr(
    { isSlip: true, amount: 499, receiverAccount: '061-410-7730' },
    '0614107730',
    500
  );
  assert.equal(shortAmt.promptPayMatched, true);
  assert.equal(shortAmt.amountMatched, false);
  assert.equal(shortAmt.verifiedForAdminReview, false);
});
