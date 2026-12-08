/** Keeps a picked-but-not-uploaded font (file + name) in this browser so a reload or Retry doesn't lose it. */
const DB = "ronb-staging", STORE = "font", KEY = "pending";
const open = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const run = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => {
  const db = await open();
  return new Promise<T>((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
};
export type StagedFont = { file: File; name: string };
export const saveStagedFont = (v: StagedFont | null) =>
  run<unknown>("readwrite", (s) => (v ? s.put(v, KEY) : s.delete(KEY)) as IDBRequest<unknown>).catch(() => undefined);
export const loadStagedFont = () =>
  run<StagedFont | undefined>("readonly", (s) => s.get(KEY)).catch(() => undefined);
