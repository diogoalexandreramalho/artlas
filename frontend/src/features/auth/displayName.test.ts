import { displayNameFromEmail } from '@/features/auth/displayName';

describe('displayNameFromEmail', () => {
  it.each([
    ['ana.silva93@example.com', 'Ana Silva'],
    ['diogo_ramalho@example.com', 'Diogo Ramalho'],
    ['jo-ann@example.com', 'Jo Ann'],
    ['pedro@example.com', 'Pedro'],
    ['1234@example.com', '1234'],
  ])('%s → %s', (email, expected) => {
    expect(displayNameFromEmail(email)).toBe(expected);
  });
});
