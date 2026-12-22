import { isNaturallyMirrored } from './mirror';

describe('isNaturallyMirrored', () => {
  it('is true for the front camera', () => {
    expect(isNaturallyMirrored('front')).toBe(true);
  });

  it('is false for the back camera', () => {
    expect(isNaturallyMirrored('back')).toBe(false);
  });
});
