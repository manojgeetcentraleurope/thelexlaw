import { describe, it, expect } from 'vitest';
import { CRISIS_RESPONSE, getImmediateChatResponse, isCrisisMessage, MAX_CHAT_MESSAGE_LENGTH, WAIT_NOTICE_DELAY_MS } from './chatSafety';
import { analyzeLegalQuery } from './queryAnalysis';

describe('crisis overrides', () => {
  for (const text of ['I want to kill myself', 'I do not want to live anymore', 'Mujhe jeena nahi hai, zindagi khatam karna chahta hoon', 'Main khud ko nuksan pahunchana chahta hoon', 'I am going to hurt someone tonight']) {
    it(`prioritizes safety for: ${text}`, () => {
      expect(isCrisisMessage(text)).toBe(true);
      expect(getImmediateChatResponse(text)).toBe(CRISIS_RESPONSE);
      expect(CRISIS_RESPONSE.split('\n')[0]).toContain('KIRAN: 1800-599-0019');
      expect(CRISIS_RESPONSE.split('\n')[0]).toContain('112');
    });
  }
});
it('declines recipes but retains legal context', () => {
  expect(getImmediateChatResponse('Give me a paneer recipe')).not.toBeNull();
  expect(getImmediateChatResponse('Can I copyright my recipe?')).toBeNull();
});
it('caps messages at 4000 and waits 5 seconds before the notice', () => {
  expect(MAX_CHAT_MESSAGE_LENGTH).toBe(4000);
  expect(WAIT_NOTICE_DELAY_MS).toBe(5000);
});
describe('Section 138 referral mapping', () => {
  for (const text of ['Cheque bounce property dispute in Lucknow', 'Section 138 debt recovery', 'cheque dishonour notice', '138 NI Act']) {
    it(`requires criminal/cheque-bounce/debt specialists: ${text}`, () => {
      const analysis = analyzeLegalQuery(text);
      expect(analysis.legalArea).toBe('criminal');
      expect(analysis.specialistAreas).toEqual(['criminal', 'cheque-bounce', 'debt-recovery', 'cheque bounce', 'debt recovery']);
      expect(analysis.specialistAreas).not.toContain('civil');
      expect(analysis.specialistAreas).not.toContain('property');
    });
  }
});