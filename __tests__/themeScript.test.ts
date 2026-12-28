import { describe, expect, it, vi } from 'vitest';
import { themeScript } from '../app/lib/themeScript';

function runScript(saved: string | null | Error, systemDark: boolean) {
  const toggle = vi.fn();
  const localStorage = { getItem: () => { if (saved instanceof Error) throw saved; return saved; } };
  new Function('localStorage', 'matchMedia', 'document', themeScript)(
    localStorage, () => ({ matches: systemDark }), { documentElement: { classList: { toggle } } },
  );
  return toggle.mock.calls;
}

describe('themeScript', () => {
  it.each([
    ['dark', false, true],
    ['light', true, false],
    [null, true, true],
    [null, false, false],
  ])('saved %j with a dark system %j gives dark %j', (saved, systemDark, dark) => {
    expect(runScript(saved, systemDark)).toEqual([['dark', dark]]);
  });

  it('follows the system when storage is blocked', () => {
    expect(runScript(new Error('blocked'), false)).toEqual([['dark', false]]);
  });
});
