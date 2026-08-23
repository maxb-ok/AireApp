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
  it('matches Command+Shift+A on Mac', () => {
    expect(isOpenShortcut(key({ metaKey: true, shiftKey: true, code: 'KeyA', key: 'a' }))).toBe(true);
  });

  it('matches Ctrl+Shift+A on Windows', () => {
    expect(isOpenShortcut(key({ ctrlKey: true, shiftKey: true, code: 'KeyA', key: 'A' }))).toBe(true);
  });

  it('ignores Command+A without Shift', () => {
    expect(isOpenShortcut(key({ metaKey: true, code: 'KeyA', key: 'a' }))).toBe(false);
  });

  it('ignores repeats and other keys', () => {
    expect(isOpenShortcut(key({ metaKey: true, shiftKey: true, repeat: true, code: 'KeyA', key: 'a' }))).toBe(false);
    expect(isOpenShortcut(key({ metaKey: true, shiftKey: true, code: 'KeyB', key: 'b' }))).toBe(false);
  });
});
