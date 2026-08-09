let revealed = true;
const listeners = new Set();

export const heroStore = {
  set(value) {
    const next = Boolean(value);
    if (next === revealed) return;
    revealed = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get() {
    return revealed;
  }
};
