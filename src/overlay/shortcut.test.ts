import { describe, expect, it } from 'vitest';
import { isOpenShortcut } from './shortcut';

function key(partial: Partial<KeyboardEvent>): KeyboardEvent {
  return {
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    repeat: false,
    code: '',
    key: '',
    ...partial,
  } as KeyboardEvent;
}

describe('isOpenShortcut', () => {
  it('matches Alt+Shift+A', () => {
    expect(isOpenShortcut(key({ altKey: true, shiftKey: true, code: 'KeyA', key: 'a' }))).toBe(true);
  });

  it('matches Option+Shift+A on Mac even if the key is Å', () => {
    expect(isOpenShortcut(key({ altKey: true, shiftKey: true, code: 'KeyA', key: 'Å' }))).toBe(true);
  });

  it('ignores Command+Shift+A', () => {
    expect(isOpenShortcut(key({ metaKey: true, shiftKey: true, code: 'KeyA', key: 'a' }))).toBe(false);
  });

  it('ignores Alt+A without Shift', () => {
    expect(isOpenShortcut(key({ altKey: true, code: 'KeyA', key: 'a' }))).toBe(false);
  });

  it('ignores repeats and other keys', () => {
    expect(isOpenShortcut(key({ altKey: true, shiftKey: true, repeat: true, code: 'KeyA', key: 'a' }))).toBe(false);
    expect(isOpenShortcut(key({ altKey: true, shiftKey: true, code: 'KeyB', key: 'b' }))).toBe(false);
  });
});
