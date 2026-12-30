import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {useLibrary} from './LibraryContext';

export const READING_LIST_STORAGE_KEY = 'pmnr_ma_liste_v1';

const LEGACY_BOOK_ID_MAP: Record<string, string> = {
  'assistant-to-the-villain-tome-1-assistant-to-the-villain':
    'assistant-to-the-villain-tome-1',
};

export function sanitizeBookIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const canonical = LEGACY_BOOK_ID_MAP[trimmed] ?? trimmed;
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    result.push(canonical);
  }
  return result;
}

export function loadReadingListFromStorage(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(READING_LIST_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeBookIdList(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveReadingListToStorage(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      READING_LIST_STORAGE_KEY,
      JSON.stringify(sanitizeBookIdList(ids)),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

/**
 * Serializes a list of book IDs into a compact query string for /ma-liste sharing.
 */
export function serializeSharedListSearch(ids: string[]): string {
  const cleaned = sanitizeBookIdList(ids);
  if (cleaned.length === 0) return '';
  const params = new URLSearchParams();
  params.set('livres', cleaned.join(','));
  return `?${params.toString()}`;
}

/**
 * Parses ?livres=id1,id2,id3 from a URL search string.
 * Returns `null` when no shared list parameter is present (personal mode),
 * or a deduplicated array of IDs when opening a shared read-only list.
 */
export function parseSharedListSearch(search: string): string[] | null {
  const params = new URLSearchParams(search);
  if (!params.has('livres')) return null;

  const rawValues = params.getAll('livres');
  const extracted: string[] = [];
  for (const raw of rawValues) {
    for (const part of raw.split(',')) {
      const trimmed = part.trim();
      if (trimmed) extracted.push(trimmed);
    }
  }
  return sanitizeBookIdList(extracted);
}

interface ReadingListContextValue {
  bookIds: string[];
  validBookIds: string[];
  count: number;
  isInList: (bookId: string) => boolean;
  toggleBook: (bookId: string) => void;
  addBook: (bookId: string) => void;
  removeBook: (bookId: string) => void;
  clearList: () => void;
}

const ReadingListContext = createContext<ReadingListContextValue | null>(null);

export function ReadingListProvider({children}: {children: React.ReactNode}) {
  const {data} = useLibrary();
  const [bookIds, setBookIds] = useState<string[]>(() =>
    loadReadingListFromStorage(),
  );

  // Persist to localStorage on every update
  useEffect(() => {
    saveReadingListToStorage(bookIds);
  }, [bookIds]);

  // Keep open tabs synchronized if the user edits their list in another tab
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== READING_LIST_STORAGE_KEY) return;
      setBookIds(loadReadingListFromStorage());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const catalogIdSet = useMemo(
    () => new Set(data.livres.map((livre) => livre.id)),
    [data.livres],
  );

  // Only count IDs that exist in the catalog once loaded (before load, preserve stored IDs)
  const validBookIds = useMemo(() => {
    if (data.livres.length === 0) return bookIds;
    return bookIds.filter((id) => catalogIdSet.has(id));
  }, [bookIds, catalogIdSet, data.livres.length]);

  const savedSet = useMemo(() => new Set(bookIds), [bookIds]);

  const isInList = useCallback(
    (bookId: string) => savedSet.has(bookId),
    [savedSet],
  );

  const addBook = useCallback((bookId: string) => {
    const trimmed = bookId.trim();
    if (!trimmed) return;
    setBookIds((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
  }, []);

  const removeBook = useCallback((bookId: string) => {
    const trimmed = bookId.trim();
    if (!trimmed) return;
    setBookIds((prev) => prev.filter((id) => id !== trimmed));
  }, []);

  const toggleBook = useCallback((bookId: string) => {
    const trimmed = bookId.trim();
    if (!trimmed) return;
    setBookIds((prev) =>
      prev.includes(trimmed)
        ? prev.filter((id) => id !== trimmed)
        : [...prev, trimmed],
    );
  }, []);

  const clearList = useCallback(() => {
    setBookIds([]);
  }, []);

  const value = useMemo<ReadingListContextValue>(
    () => ({
      bookIds,
      validBookIds,
      count: validBookIds.length,
      isInList,
      toggleBook,
      addBook,
      removeBook,
      clearList,
    }),
    [bookIds, validBookIds, isInList, toggleBook, addBook, removeBook, clearList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList(): ReadingListContextValue {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used within ReadingListProvider');
  }
  return ctx;
}
