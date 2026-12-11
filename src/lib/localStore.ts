import initialLibraryData from '../data/library.json';
import type {
  AdminStats,
  AuthResponse,
  BangladeshCity,
  BeverageType,
  Book,
  BookCategory,
  BorrowRecord,
  ChaCardTheme,
  ChaLanguage,
  ChaOffer,
  CoverTheme,
  DrinkType,
  HandoverMethod,
  LocationMode,
  PreferredTime,
  TeaType,
  UserProfile,
  UserRole,
} from '../types';
import { BOOK_CATEGORIES } from './categories';
import { BANGLADESH_CITIES, CITY_AREAS } from './locations';

const STORE_KEY = 'booknook_library_v1';
const SESSION_KEY = 'booknook_session_v1';

export interface LocalUserRecord extends UserProfile {
  password?: string;
  createdAt: string;
}

interface LocalDatabase {
  users: LocalUserRecord[];
  books: Book[];
  borrows: BorrowRecord[];
}

interface StoredSession {
  token: string;
  email: string;
  expiresAt: number;
}

const COVER_THEMES: CoverTheme[] = [
  'ivory',
  'charcoal',
  'forest',
  'burgundy',
  'navy',
  'ochre',
  'sand',
  'lean-startup',
  'good-to-great',
  'four-hour',
  'principles',
  'shoe-dog',
  'espresso',
  'gold-filigree',
  'celestial',
  'dune',
  'storybook',
  'compass',
];

const VALID_TEA_TYPES: TeaType[] = ['Dudh Cha', 'Lal Cha', 'Masala Cha', 'Lebu Cha', 'Coffee'];
const VALID_CHA_LANGUAGES: ChaLanguage[] = ['bn', 'en'];
const VALID_CHA_THEMES: ChaCardTheme[] = ['Warm Cream', 'Terracotta', 'Espresso'];
const VALID_HANDOVER_METHODS: HandoverMethod[] = ['Meetup & Cha Spot', 'Area Pickup', 'Courier / Drop'];
const VALID_PREFERRED_TIMES: PreferredTime[] = ['Morning', 'Afternoon', 'Evening'];

let memoryStoreFallback: LocalDatabase | null = null;

function createId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${randomPart}`;
}

function daysBetweenToday(isoDate: string): number {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(isoDate);
  const targetStart = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  return Math.round((targetStart - todayStart) / 86400000);
}

function isSafeImageUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function toPublicUser(user: LocalUserRecord): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    photoUrl: user.photoUrl,
    phone: user.phone,
    address: user.address,
    provider: user.provider,
    role: user.role || 'user',
    createdAt: user.createdAt,
  };
}

function buildInitialDatabase(): LocalDatabase {
  const raw = initialLibraryData as unknown as LocalDatabase;
  return {
    users: (raw.users || []).map((u) => ({ ...u })),
    books: (raw.books || []).map((b) => ({ ...b })),
    borrows: (raw.borrows || []).map((br) => ({
      ...br,
      remindersSent: br.remindersSent
        ? { ...br.remindersSent }
        : { twoDaysBefore: false, oneDayBefore: false },
      chaOffer: br.chaOffer
        ? { ...br.chaOffer }
        : { offered: false, teaType: 'Dudh Cha', message: '', cardTheme: 'Warm Cream', status: 'pending' },
    })),
  };
}

function readStore(): LocalDatabase {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (Array.isArray(parsed.books) && Array.isArray(parsed.users) && Array.isArray(parsed.borrows)) {
        return parsed;
      }
    }
  } catch {
    if (memoryStoreFallback) return memoryStoreFallback;
  }

  const seeded = buildInitialDatabase();
  writeStore(seeded);
  return seeded;
}

function writeStore(next: LocalDatabase): void {
  memoryStoreFallback = next;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    // Fallback remains in memory if storage quota is exceeded
  }
}

export function getSavedSessionToken(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed?.token || !parsed.email || parsed.expiresAt < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed.token;
  } catch {
    return null;
  }
}

function saveSession(email: string): string {
  const token = `bn_${createId('tok')}`;
  const session: StoredSession = {
    token,
    email: email.toLowerCase(),
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage restrictions
  }
  return token;
}

export function logoutSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

function requireActiveUser(db: LocalDatabase): LocalUserRecord {
  let activeEmail: string | null = null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredSession;
      if (parsed.expiresAt >= Date.now()) {
        activeEmail = parsed.email;
      }
    }
  } catch {
    activeEmail = null;
  }

  if (!activeEmail) {
    throw new Error('Unauthorized: Please sign in first.');
  }

  const user = db.users.find((u) => u.email.toLowerCase() === activeEmail!.toLowerCase());
  if (!user) {
    throw new Error('Unauthorized: Account not found.');
  }
  return user;
}

function requireAdmin(db: LocalDatabase): LocalUserRecord {
  const user = requireActiveUser(db);
  if (user.role !== 'admin') {
    throw new Error('Forbidden: Admin access required.');
  }
  return user;
}

export async function restoreActiveSession(): Promise<{ token: string; user: UserProfile } | null> {
  const token = getSavedSessionToken();
  if (!token) return null;
  try {
    const db = readStore();
    const active = requireActiveUser(db);
    return { token, user: toPublicUser(active) };
  } catch {
    logoutSession();
    return null;
  }
}

export async function loginWithCredentials(email: string, password: string): Promise<AuthResponse> {
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }
  const db = readStore();
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || !user.password || user.password !== password) {
    throw new Error('Invalid email or password.');
  }
  const token = saveSession(user.email);
  return { token, user: toPublicUser(user) };
}

export async function registerMember(payload: {
  name: string;
  email: string;
  photoUrl: string;
  phone?: string;
  address?: string;
  password: string;
}): Promise<AuthResponse> {
  const { name, email, photoUrl, phone, address, password } = payload;
  if (!name.trim()) {
    throw new Error('Please enter your full name.');
  }
  if (!email.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new Error(
      'Password must be at least 6 characters and include both uppercase and lowercase letters.'
    );
  }

  const db = readStore();
  const normalizedEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser: LocalUserRecord = {
    id: createId('usr'),
    name: name.trim(),
    email: normalizedEmail,
    photoUrl: isSafeImageUrl(photoUrl),
    phone: phone?.trim() ? phone.trim().slice(0, 30) : undefined,
    address: address?.trim() ? address.trim().slice(0, 140) : undefined,
    provider: 'credentials',
    role: 'user',
    password,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeStore(db);

  const token = saveSession(newUser.email);
  return { token, user: toPublicUser(newUser) };
}

export async function loginWithGoogleAccount(payload: {
  name?: string;
  email?: string;
  photoUrl?: string;
} = {}): Promise<AuthResponse> {
  const targetEmail =
    typeof payload.email === 'string' && payload.email.includes('@')
      ? payload.email.trim().toLowerCase()
      : 'arifain.nayem@northsouth.edu';
  const targetName =
    typeof payload.name === 'string' && payload.name.trim()
      ? payload.name.trim()
      : 'Arifain Nayem';

  const db = readStore();
  let user = db.users.find((u) => u.email.toLowerCase() === targetEmail);
  if (!user) {
    user = {
      id: createId('usr'),
      name: targetName,
      email: targetEmail,
      photoUrl: isSafeImageUrl(payload.photoUrl),
      provider: 'google',
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    writeStore(db);
  } else if (payload.photoUrl && !user.photoUrl) {
    user.photoUrl = isSafeImageUrl(payload.photoUrl);
    writeStore(db);
  }

  const token = saveSession(user.email);
  return { token, user: toPublicUser(user) };
}

export async function updateMemberProfile(payload: {
  name: string;
  photoUrl: string;
}): Promise<UserProfile> {
  const db = readStore();
  const active = requireActiveUser(db);
  if (payload.name.trim()) {
    active.name = payload.name.trim();
  }
  active.photoUrl = isSafeImageUrl(payload.photoUrl);
  writeStore(db);
  return toPublicUser(active);
}

export async function dispatchLocalRequest<T>(
  pathWithQuery: string,
  options: RequestInit = {}
): Promise<T> {
  const url = new URL(pathWithQuery, 'https://booknook.local');
  const pathname = url.pathname;
  const method = (options.method || 'GET').toUpperCase();
  const body =
    typeof options.body === 'string' && options.body.trim()
      ? (JSON.parse(options.body) as Record<string, any>)
      : {};

  const db = readStore();

  // Books
  if (pathname === '/api/books' && method === 'GET') {
    const category = url.searchParams.get('category') || '';
    const city = url.searchParams.get('city') || '';
    const area = url.searchParams.get('area') || '';
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const ownerEmail = (url.searchParams.get('ownerEmail') || '').trim().toLowerCase();
    const sort = url.searchParams.get('sort') || 'newest';
    const limit = Number.parseInt(url.searchParams.get('limit') || '0', 10);

    let results = [...db.books];
    if (category && category !== 'All') {
      results = results.filter((b) => b.category === category);
    }
    if (city && city !== 'All') {
      results = results.filter((b) => b.city.toLowerCase() === city.toLowerCase());
    }
    if (area && area !== 'All') {
      results = results.filter((b) => b.area.toLowerCase() === area.toLowerCase());
    }
    if (ownerEmail) {
      results = results.filter((b) => b.addedByEmail.toLowerCase() === ownerEmail);
    }
    if (search) {
      results = results.filter(
        (b) =>
          b.title.toLowerCase().includes(search) ||
          b.author.toLowerCase().includes(search) ||
          b.category.toLowerCase().includes(search) ||
          b.city.toLowerCase().includes(search) ||
          b.area.toLowerCase().includes(search) ||
          b.fixedLocation.toLowerCase().includes(search)
      );
    }

    if (sort === 'newest') {
      results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'title') {
      results.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (limit > 0) {
      results = results.slice(0, limit);
    }
    return results as T;
  }

  if (pathname === '/api/books' && method === 'POST') {
    const active = requireActiveUser(db);
    const {
      title,
      author,
      category,
      city,
      area,
      fixedLocation,
      image,
      description,
      totalCopies,
      coverTheme,
      quote,
    } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      throw new Error('Book title is required.');
    }
    if (!author || typeof author !== 'string' || !author.trim()) {
      throw new Error('Author name is required.');
    }
    if (!BOOK_CATEGORIES.includes(category as BookCategory)) {
      throw new Error('Please select a valid book category.');
    }
    const normalizedCity: BangladeshCity = BANGLADESH_CITIES.includes(city) ? city : 'Dhaka';
    if (!fixedLocation || typeof fixedLocation !== 'string' || !fixedLocation.trim()) {
      throw new Error('Fixed Handover Spot is required.');
    }
    if (!description || typeof description !== 'string' || !description.trim()) {
      throw new Error('Short description is required.');
    }

    const parsedCopies = Number.parseInt(String(totalCopies ?? 1), 10);
    if (!Number.isFinite(parsedCopies) || parsedCopies < 1) {
      throw new Error('Total copies must be at least 1.');
    }

    const fallbackTheme = COVER_THEMES[db.books.length % COVER_THEMES.length];
    const resolvedArea =
      typeof area === 'string' && area.trim()
        ? area.trim().slice(0, 60)
        : CITY_AREAS[normalizedCity][0] || fixedLocation.trim().split(',')[0].trim();

    const newBook: Book = {
      id: createId('bk'),
      title: title.trim(),
      author: author.trim(),
      category: category as BookCategory,
      city: normalizedCity,
      area: resolvedArea,
      fixedLocation: fixedLocation.trim().slice(0, 120),
      image: isSafeImageUrl(image),
      coverTheme: COVER_THEMES.includes(coverTheme) ? coverTheme : fallbackTheme,
      quote: typeof quote === 'string' && quote.trim() ? quote.trim() : undefined,
      description: description.trim(),
      totalCopies: parsedCopies,
      availableCopies: parsedCopies,
      addedByName: active.name,
      addedByEmail: active.email,
      createdAt: new Date().toISOString(),
    };

    db.books.unshift(newBook);
    writeStore(db);
    return newBook as T;
  }

  const bookIdMatch = pathname.match(/^\/api\/books\/([^/]+)$/);
  if (bookIdMatch) {
    const bookId = decodeURIComponent(bookIdMatch[1]);
    if (method === 'GET') {
      requireActiveUser(db);
      const book = db.books.find((b) => b.id === bookId);
      if (!book) throw new Error('Book not found.');
      return book as T;
    }

    if (method === 'PATCH') {
      const active = requireActiveUser(db);
      const idx = db.books.findIndex((b) => b.id === bookId);
      if (idx === -1) throw new Error('Book not found.');
      const existing = db.books[idx];
      const isOwner = existing.addedByEmail.toLowerCase() === active.email.toLowerCase();
      if (!isOwner && active.role !== 'admin') {
        throw new Error('You can only edit books that you added.');
      }

      const {
        title,
        author,
        category,
        city,
        area,
        fixedLocation,
        image,
        description,
        totalCopies,
        coverTheme,
        quote,
      } = body;

      if (category && !BOOK_CATEGORIES.includes(category as BookCategory)) {
        throw new Error('Invalid category.');
      }
      if (city && !BANGLADESH_CITIES.includes(city)) {
        throw new Error('Invalid city selection.');
      }

      let nextTotal = existing.totalCopies;
      let nextAvailable = existing.availableCopies;
      if (totalCopies !== undefined) {
        const parsed = Number.parseInt(String(totalCopies), 10);
        if (!Number.isFinite(parsed) || parsed < 1) {
          throw new Error('Total copies must be at least 1.');
        }
        const borrowedCount = Math.max(0, existing.totalCopies - existing.availableCopies);
        if (parsed < borrowedCount) {
          throw new Error(
            `Cannot reduce total copies below currently borrowed count (${borrowedCount}).`
          );
        }
        nextTotal = parsed;
        nextAvailable = parsed - borrowedCount;
      }

      const nextCity: BangladeshCity = city || existing.city;
      const updated: Book = {
        ...existing,
        title: typeof title === 'string' && title.trim() ? title.trim() : existing.title,
        author: typeof author === 'string' && author.trim() ? author.trim() : existing.author,
        category: category || existing.category,
        city: nextCity,
        area: typeof area === 'string' && area.trim() ? area.trim().slice(0, 60) : existing.area,
        fixedLocation:
          typeof fixedLocation === 'string' && fixedLocation.trim()
            ? fixedLocation.trim().slice(0, 120)
            : existing.fixedLocation,
        image: typeof image === 'string' ? isSafeImageUrl(image) : existing.image,
        coverTheme: COVER_THEMES.includes(coverTheme) ? coverTheme : existing.coverTheme,
        quote: typeof quote === 'string' ? quote.trim() : existing.quote,
        description:
          typeof description === 'string' && description.trim()
            ? description.trim()
            : existing.description,
        totalCopies: nextTotal,
        availableCopies: nextAvailable,
      };

      db.books[idx] = updated;
      db.borrows = db.borrows.map((br) =>
        br.bookId === updated.id
          ? {
              ...br,
              bookTitle: updated.title,
              bookAuthor: updated.author,
              bookImage: updated.image,
              city: updated.city,
            }
          : br
      );
      writeStore(db);
      return updated as T;
    }

    if (method === 'DELETE') {
      const active = requireActiveUser(db);
      const book = db.books.find((b) => b.id === bookId);
      if (!book) throw new Error('Book not found.');
      const isOwner = book.addedByEmail.toLowerCase() === active.email.toLowerCase();
      if (!isOwner && active.role !== 'admin') {
        throw new Error('You can only delete books that you added.');
      }

      db.books = db.books.filter((b) => b.id !== bookId);
      db.borrows = db.borrows.filter((br) => br.bookId !== bookId);
      writeStore(db);
      return { message: 'Book deleted successfully.', id: bookId } as T;
    }
  }

  // Borrows
  if (pathname === '/api/borrows' && method === 'GET') {
    const active = requireActiveUser(db);
    const view = url.searchParams.get('view') || 'mine';
    const userEmail = active.email.toLowerCase();

    if (view === 'incoming') {
      return db.borrows.filter((br) => br.ownerEmail.toLowerCase() === userEmail) as T;
    }
    if (view === 'all') {
      if (active.role !== 'admin') {
        throw new Error('Admin access required.');
      }
      return db.borrows as T;
    }
    return db.borrows.filter((br) => br.userEmail.toLowerCase() === userEmail) as T;
  }

  if (pathname === '/api/borrows' && method === 'POST') {
    const active = requireActiveUser(db);
    const {
      bookId,
      days,
      durationDays,
      locationMode,
      suggestedLocation,
      handoverMethod,
      handoverLocation,
      preferredTime,
      chaOffer,
    } = body;

    if (!bookId || typeof bookId !== 'string') {
      throw new Error('Book ID is required.');
    }
    const book = db.books.find((b) => b.id === bookId);
    if (!book) throw new Error('Book not found.');

    const userEmail = active.email.toLowerCase();
    const alreadyBorrowed = db.borrows.some(
      (br) =>
        br.bookId === book.id &&
        br.userEmail.toLowerCase() === userEmail &&
        br.status !== 'rejected'
    );
    if (alreadyBorrowed) {
      throw new Error('You already have an active or pending request for this book.');
    }
    if (book.availableCopies <= 0) {
      throw new Error('No copies are currently available for borrowing.');
    }

    const rawDuration = durationDays ?? days ?? 7;
    const parsedDays = Number.parseInt(String(rawDuration), 10);
    const finalDays = [7, 14, 21].includes(parsedDays) ? parsedDays : 7;

    const borrowDate = new Date();
    const returnDate = new Date(borrowDate.getTime() + finalDays * 86400 * 1000);

    const ownerFixedLocation = book.fixedLocation || `${book.area}, ${book.city}`;
    const rawSuggested =
      typeof suggestedLocation === 'string' && suggestedLocation.trim()
        ? suggestedLocation.trim().slice(0, 120)
        : typeof handoverLocation === 'string' &&
            handoverLocation.trim() &&
            handoverLocation.trim() !== ownerFixedLocation
          ? handoverLocation.trim().slice(0, 120)
          : '';
    const resolvedLocationMode: LocationMode =
      locationMode === 'borrower_suggested' && rawSuggested
        ? 'borrower_suggested'
        : 'owner_fixed';

    const chaInput = chaOffer && typeof chaOffer === 'object' ? chaOffer : {};
    const offered = Boolean(chaInput.offered);
    const language: ChaLanguage = VALID_CHA_LANGUAGES.includes(chaInput.language)
      ? chaInput.language
      : 'bn';
    const rawBev = chaInput.beverage || (chaInput.drinkType === 'Coffee' ? 'coffee' : 'cha');
    const beverage: BeverageType = rawBev === 'coffee' ? 'coffee' : 'cha';
    const drinkType: DrinkType = beverage === 'coffee' ? 'Coffee' : 'Cha';
    const defaultNote =
      language === 'bn'
        ? drinkType === 'Coffee'
          ? 'বই নেওয়ার সাথে ১ কাপ কফি আমার পক্ষ থেকে!'
          : 'বই নেওয়ার সাথে ১ কাপ চা আমার পক্ষ থেকে!'
        : drinkType === 'Coffee'
          ? '1 cup of Coffee on me when we meet for the book!'
          : '1 cup of Cha on me when we meet for the book!';

    const fallbackTeaType: TeaType =
      drinkType === 'Coffee'
        ? 'Coffee'
        : VALID_TEA_TYPES.includes(chaInput.teaType)
          ? chaInput.teaType
          : 'Dudh Cha';

    const normalizedCha: ChaOffer = {
      offered,
      beverage,
      drinkType,
      language,
      teaType: fallbackTeaType,
      message:
        typeof chaInput.message === 'string' && chaInput.message.trim()
          ? chaInput.message.trim().slice(0, 140)
          : defaultNote,
      cardTheme: VALID_CHA_THEMES.includes(chaInput.cardTheme) ? chaInput.cardTheme : 'Warm Cream',
      status: 'pending',
    };

    const normalizedMethod: HandoverMethod = VALID_HANDOVER_METHODS.includes(handoverMethod)
      ? handoverMethod
      : 'Meetup & Cha Spot';
    const normalizedTime: PreferredTime = VALID_PREFERRED_TIMES.includes(preferredTime)
      ? preferredTime
      : 'Evening';

    const record: BorrowRecord = {
      id: createId('brw'),
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookImage: book.image,
      coverTheme: book.coverTheme,
      city: book.city,
      ownerName: book.addedByName,
      ownerEmail: book.addedByEmail,
      userEmail: active.email,
      userName: active.name,
      durationDays: finalDays,
      borrowDate: borrowDate.toISOString(),
      returnDate: returnDate.toISOString(),
      status: 'pending_approval',
      locationMode: resolvedLocationMode,
      ownerFixedLocation,
      suggestedLocation: resolvedLocationMode === 'borrower_suggested' ? rawSuggested : undefined,
      finalLocation: ownerFixedLocation,
      handoverCode: `BN-${Math.floor(1000 + Math.random() * 9000)}`,
      handoverStatus: 'Pending Approval',
      handoverMethod: normalizedMethod,
      handoverLocation:
        resolvedLocationMode === 'borrower_suggested' ? rawSuggested : ownerFixedLocation,
      preferredTime: normalizedTime,
      remindersSent: { twoDaysBefore: false, oneDayBefore: false },
      chaOffer: normalizedCha,
    };

    db.borrows.unshift(record);
    writeStore(db);
    return { borrow: record, book } as T;
  }

  const borrowDecisionMatch = pathname.match(/^\/api\/borrows\/([^/]+)\/decision$/);
  if (borrowDecisionMatch && method === 'PATCH') {
    const active = requireActiveUser(db);
    const borrowId = decodeURIComponent(borrowDecisionMatch[1]);
    const { decision } = body;
    if (decision !== 'keep_fixed' && decision !== 'accept_suggested' && decision !== 'reject') {
      throw new Error('Invalid location decision.');
    }

    const borrowIdx = db.borrows.findIndex((br) => br.id === borrowId);
    if (borrowIdx === -1) throw new Error('Borrow request not found.');
    const borrow = db.borrows[borrowIdx];
    const isOwner = borrow.ownerEmail.toLowerCase() === active.email.toLowerCase();
    if (!isOwner && active.role !== 'admin') {
      throw new Error('Only the book owner can decide on this borrow request.');
    }
    if (borrow.status !== 'pending_approval') {
      throw new Error('This borrow request has already been processed.');
    }

    if (decision === 'reject') {
      db.borrows.splice(borrowIdx, 1);
      writeStore(db);
      return { removedId: borrow.id, status: 'rejected' } as T;
    }

    const bookIdx = db.books.findIndex((b) => b.id === borrow.bookId);
    if (bookIdx === -1) throw new Error('Book not found.');
    const book = db.books[bookIdx];
    if (book.availableCopies <= 0) {
      throw new Error('No copies are currently available to approve this request.');
    }

    const chosenLocation =
      decision === 'accept_suggested' && borrow.suggestedLocation
        ? borrow.suggestedLocation
        : borrow.ownerFixedLocation;

    const updatedBook: Book = { ...book, availableCopies: book.availableCopies - 1 };
    const updatedBorrow: BorrowRecord = {
      ...borrow,
      status: 'approved',
      finalLocation: chosenLocation,
      handoverLocation: chosenLocation,
      handoverStatus: 'Pending Handover',
    };

    db.books[bookIdx] = updatedBook;
    db.borrows[borrowIdx] = updatedBorrow;
    writeStore(db);
    return { borrow: updatedBorrow, book: updatedBook } as T;
  }

  const chaMatch = pathname.match(/^\/api\/borrows\/([^/]+)\/cha-response$/);
  if (chaMatch && method === 'PATCH') {
    const active = requireActiveUser(db);
    const borrowId = decodeURIComponent(chaMatch[1]);
    const { status } = body;
    if (status !== 'accepted' && status !== 'rejected') {
      throw new Error('Status must be accepted or rejected.');
    }

    const idx = db.borrows.findIndex((br) => br.id === borrowId);
    if (idx === -1) throw new Error('Borrow record not found.');
    const borrow = db.borrows[idx];
    const isOwner = borrow.ownerEmail.toLowerCase() === active.email.toLowerCase();
    if (!isOwner && active.role !== 'admin') {
      throw new Error('Only the book owner can respond to this Cha invitation.');
    }
    if (!borrow.chaOffer?.offered) {
      throw new Error('No Cha card is attached to this borrow.');
    }

    db.borrows[idx] = {
      ...borrow,
      chaOffer: { ...borrow.chaOffer, status },
    };
    writeStore(db);
    return db.borrows[idx] as T;
  }

  const handoverMatch = pathname.match(/^\/api\/borrows\/([^/]+)\/handover$/);
  if (handoverMatch && method === 'PATCH') {
    const active = requireActiveUser(db);
    const borrowId = decodeURIComponent(handoverMatch[1]);
    const { handoverStatus } = body;
    if (handoverStatus !== 'Pending Handover' && handoverStatus !== 'In Hand') {
      throw new Error('Invalid handover status.');
    }

    const idx = db.borrows.findIndex((br) => br.id === borrowId);
    if (idx === -1) throw new Error('Borrow record not found.');
    const borrow = db.borrows[idx];
    const isOwner = borrow.ownerEmail.toLowerCase() === active.email.toLowerCase();
    if (!isOwner && active.role !== 'admin') {
      throw new Error('Only the book owner or an admin can update handover status.');
    }

    db.borrows[idx] = { ...borrow, handoverStatus };
    writeStore(db);
    return db.borrows[idx] as T;
  }

  const borrowDeleteMatch = pathname.match(/^\/api\/borrows\/([^/]+)$/);
  if (borrowDeleteMatch && method === 'DELETE') {
    const active = requireActiveUser(db);
    const borrowId = decodeURIComponent(borrowDeleteMatch[1]);
    const borrowIdx = db.borrows.findIndex((br) => br.id === borrowId);
    if (borrowIdx === -1) throw new Error('Borrow record not found.');

    const borrow = db.borrows[borrowIdx];
    const isBorrower = borrow.userEmail.toLowerCase() === active.email.toLowerCase();
    if (!isBorrower && active.role !== 'admin') {
      throw new Error('You can only return or cancel books you requested.');
    }

    db.borrows.splice(borrowIdx, 1);

    if (borrow.status === 'approved') {
      const bookIdx = db.books.findIndex((b) => b.id === borrow.bookId);
      if (bookIdx !== -1) {
        const book = db.books[bookIdx];
        db.books[bookIdx] = {
          ...book,
          availableCopies: Math.min(book.totalCopies, book.availableCopies + 1),
        };
      }
    }

    writeStore(db);
    return {
      message:
        borrow.status === 'approved'
          ? 'Book returned successfully.'
          : 'Pending borrow request cancelled.',
      id: borrowId,
    } as T;
  }

  // Admin
  if (pathname === '/api/admin/stats' && method === 'GET') {
    requireAdmin(db);
    const totalCopies = db.books.reduce((sum, b) => sum + b.totalCopies, 0);
    const totalAvailableCopies = db.books.reduce((sum, b) => sum + b.availableCopies, 0);
    const approvedBorrows = db.borrows.filter((br) => br.status === 'approved');
    const pendingRequests = db.borrows.filter((br) => br.status === 'pending_approval').length;
    const dueSoonOrOverdue = approvedBorrows.filter(
      (br) => daysBetweenToday(br.returnDate) <= 2
    ).length;
    const acceptedChaTreats = db.borrows.filter(
      (br) => br.chaOffer?.offered && br.chaOffer.status === 'accepted'
    ).length;

    const stats: AdminStats = {
      totalBooks: db.books.length,
      totalCopies,
      totalAvailableCopies,
      activeBorrows: approvedBorrows.length,
      pendingRequests,
      dueSoonOrOverdue,
      totalUsers: db.users.length,
      acceptedChaTreats,
    };
    return stats as T;
  }

  if (pathname === '/api/admin/users' && method === 'GET') {
    requireAdmin(db);
    return db.users.map((u) => toPublicUser(u)) as T;
  }

  const roleMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/role$/);
  if (roleMatch && method === 'PATCH') {
    const active = requireAdmin(db);
    const targetId = decodeURIComponent(roleMatch[1]);
    const { role } = body;
    if (role !== 'admin' && role !== 'user') {
      throw new Error('Role must be user or admin.');
    }

    const idx = db.users.findIndex((u) => u.id === targetId);
    if (idx === -1) throw new Error('User not found.');
    const target = db.users[idx];
    if (target.email.toLowerCase() === active.email.toLowerCase() && role === 'user') {
      throw new Error('You cannot remove your own admin role while signed in.');
    }

    db.users[idx] = { ...target, role: role as UserRole };
    writeStore(db);
    return { user: toPublicUser(db.users[idx]) } as T;
  }

  if (pathname === '/api/admin/borrows' && method === 'GET') {
    requireAdmin(db);
    return db.borrows as T;
  }

  throw new Error(`Unsupported local route: ${method} ${pathname}`);
}
