import { describe, it, expect } from 'vitest';
import { formatLawyerName } from './lawyerService';

describe('formatLawyerName', () => {
  it('adds a single Adv. prefix to a plain name', () => {
    expect(formatLawyerName('Priya Nair')).toBe('Adv. Priya Nair');
  });
  it('does not double the prefix when the name already has Adv.', () => {
    expect(formatLawyerName('Adv. Manoj (Test)')).toBe('Adv. Manoj (Test)');
  });
  it('normalises a stored "Advocate" prefix', () => {
    expect(formatLawyerName('Advocate Rahul Mehta')).toBe('Adv. Rahul Mehta');
  });
});
