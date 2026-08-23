export function isTyping(e: KeyboardEvent): boolean {
  return e.composedPath().some((node) => {
    if (!(node instanceof HTMLElement)) return false;
    const tag = node.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return node.isContentEditable;
  });
}

export function isOpenShortcut(e: KeyboardEvent): boolean {
  const combo = (e.metaKey || e.ctrlKey) && e.shiftKey && !e.altKey;
  if (!combo || e.repeat) return false;
  return e.code === 'KeyA' || e.key.toLowerCase() === 'a';
}
