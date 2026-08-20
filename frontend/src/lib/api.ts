// Lightweight API wrapper: local fallback + proxy to backend when VITE_API_URL is set
type AnyRecord = Record<string, any>;

export interface LocalUser {
  id: string;
  email: string;
  app_metadata: AnyRecord;
  user_metadata: AnyRecord;
  aud: string;
  created_at: string;
}

export interface LocalSession {
  access_token: string;
  user: LocalUser;
  expires_at: number;
}

const STORAGE_KEY = "local-app-data";
const AUTH_STORAGE_KEY = "local-auth-session";

const seedData: Record<string, AnyRecord[]> = {
  profiles: [],
  church_groups: [],
  branches: [],
  events: [],
  committee_members: [],
  complaints: [],
};

const getStoredData = (): Record<string, AnyRecord[]> => {
  if (typeof window === "undefined") return seedData;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
      return seedData;
    }
    const parsed = JSON.parse(raw) as Record<string, AnyRecord[]>;
    return parsed && Object.keys(parsed).length > 0 ? parsed : seedData;
  } catch {
    return seedData;
  }
};

const saveStoredData = (data: Record<string, AnyRecord[]>) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
};

const readAuthSession = (): LocalSession | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeAuthSession = (session: LocalSession | null) => {
  if (typeof window !== "undefined") {
    if (session) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }
};

const makeId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const buildSession = (email: string, userId: string): LocalSession => ({
  access_token: `local-${userId}`,
  user: {
    id: userId,
    email,
    app_metadata: {},
    user_metadata: {},
    aud: "authenticated",
    created_at: new Date().toISOString(),
  },
  expires_at: Math.floor(Date.now() / 1000) + 3600,
});

class QueryBuilder {
  private table: string;
  private operation: "select" | "insert" | "update" | "delete" = "select";
  private columns: string | null = null;
  private filters: Array<[string, unknown]> = [];
  private comparators: Array<{ column: string; operator: "gte"; value: unknown }> = [];
  private orderBy: string | null = null;
  private orderAscending = true;
  private single = false;
  private limitCount: number | null = null;
  private payload: AnyRecord | null = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns: string) {
    this.columns = columns;
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = column;
    this.orderAscending = options?.ascending ?? true;
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push([column, value]);
    return this;
  }

  gte(column: string, value: unknown) {
    this.comparators.push({ column, operator: "gte", value });
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  maybeSingle() {
    this.single = true;
    return this;
  }

  insert(payload: AnyRecord) {
    this.operation = "insert";
    this.payload = payload;
    return Promise.resolve(this.execute());
  }

  update(payload: AnyRecord) {
    this.operation = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.operation = "delete";
    return this;
  }

  then(resolve: (value: { data: any; error: null }) => unknown, reject?: (reason?: unknown) => unknown) {
    return this.execute().then(resolve, reject);
  }

  catch(reject: (reason?: unknown) => unknown) {
    return this.execute().catch(reject);
  }

  async execute() {
    const store = getStoredData();
    const tableRows = store[this.table] ?? [];

    if (this.operation === "insert") {
      const row = {
        ...this.payload,
        id: this.payload?.id ?? makeId(),
        created_at: new Date().toISOString(),
      };
      tableRows.push(row);
      store[this.table] = tableRows;
      saveStoredData(store);
      return { data: row, error: null };
    }

    let filteredRows = [...tableRows];

    for (const [column, value] of this.filters) {
      filteredRows = filteredRows.filter((row) => row[column] === value);
    }

    for (const comparator of this.comparators) {
      filteredRows = filteredRows.filter((row) => {
        const value = row[comparator.column];
        if (value === undefined || value === null) return false;
        return value >= comparator.value;
      });
    }

    if (this.orderBy) {
      filteredRows.sort((a, b) => {
        const left = a[this.orderBy!];
        const right = b[this.orderBy!];
        if (typeof left === "number" && typeof right === "number") {
          return this.orderAscending ? left - right : right - left;
        }
        const leftStr = String(left ?? "");
        const rightStr = String(right ?? "");
        return this.orderAscending ? leftStr.localeCompare(rightStr) : rightStr.localeCompare(leftStr);
      });
    }

    if (this.limitCount !== null) {
      filteredRows = filteredRows.slice(0, this.limitCount);
    }

    if (this.operation === "delete") {
      const nextRows = tableRows.filter((row) => !this.filters.some(([column, value]) => row[column] === value));
      store[this.table] = nextRows;
      saveStoredData(store);
      return { data: null, error: null };
    }

    if (this.operation === "update") {
      const matches = (row: AnyRecord) => this.filters.every(([column, value]) => row[column] === value);
      const updatedRows = tableRows.map((row) => (matches(row) ? { ...row, ...this.payload } : row));
      store[this.table] = updatedRows;
      saveStoredData(store);
      const resultRows = updatedRows.filter(matches);
      return { data: this.single ? resultRows[0] ?? null : resultRows, error: null };
    }

    if (this.single) {
      return { data: filteredRows[0] ?? null, error: null };
    }

    return { data: filteredRows, error: null };
  }
}

const authState = {
  currentSession: readAuthSession(),
};

const createLocalAuthApi = () => ({
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    if (!email || !password) {
      return { data: { session: null, user: null }, error: { message: "Email and password are required." } };
    }

    const userId = email.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "demo-user";
    const session = buildSession(email, userId);
    authState.currentSession = session;
    writeAuthSession(session);

    return { data: { session, user: session.user }, error: null };
  },

  async signUp({ email, password, options }: { email: string; password: string; options?: { data?: AnyRecord } }) {
    if (!email || !password) {
      return { data: { session: null, user: null }, error: { message: "Email and password are required." } };
    }

    const userId = email.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "demo-user";
    const session = buildSession(email, userId);
    authState.currentSession = session;
    writeAuthSession(session);

    const store = getStoredData();
    const profileRow = {
      id: makeId(),
      user_id: userId,
      first_name: options?.data?.first_name || "",
      last_name: options?.data?.last_name || "",
      phone: options?.data?.phone || "",
      status: "pending",
      role: options?.data?.access_request || "member",
      avatar_url: options?.data?.avatar_url || "",
      created_at: new Date().toISOString(),
    };
    store.profiles = [...(store.profiles ?? []), profileRow];
    saveStoredData(store);

    return { data: { session, user: session.user }, error: null };
  },

  async signOut() {
    authState.currentSession = null;
    writeAuthSession(null);
    return { error: null };
  },

  getSession() {
    const session = authState.currentSession;
    return Promise.resolve({ data: { session }, error: null });
  },

  onAuthStateChange(callback: (event: string, session: LocalSession | null) => void) {
    callback("INITIAL_SESSION", authState.currentSession ?? null);

    return {
      unsubscribe: () => undefined,
    };
  },
});

const storageApi = {
  from(bucket: string) {
    return {
      async upload(filePath: string, _file: File | Blob) {
        const store = getStoredData();
        const existing = store[bucket] ?? [];
        existing.push({ filePath, uploadedAt: new Date().toISOString() });
        store[bucket] = existing;
        saveStoredData(store);
        return { data: { path: filePath }, error: null };
      },
      getPublicUrl(filePath: string) {
        return { data: { publicUrl: `/uploads/${bucket}/${filePath}` } };
      },
    };
  },
};

export const api = {
  auth: createLocalAuthApi(),
  storage: storageApi,
  from(table: string) {
    const API = (import.meta as any).env?.VITE_API_URL || '';
    if (!API) {
      return new QueryBuilder(table);
    }

    return {
      async select(_cols = '*') {
        const res = await fetch(`${API}/api/${table}`);
        const data = await res.json();
        return { data, error: null };
      },
      async insert(payload: any) {
        const res = await fetch(`${API}/api/${table}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
        });
        const data = await res.json();
        return { data, error: null };
      },
    };
  },
  rpc(name: string, args: AnyRecord = {}) {
    const API = (import.meta as any).env?.VITE_API_URL || '';
    if (!API) {
      const session = authState.currentSession;
      const isAdmin = Boolean(session?.user?.email?.includes("admin") || (args._role === "admin" && session?.user?.id));
      return Promise.resolve({ data: name === "has_role" ? isAdmin : null, error: null });
    }

    return fetch(`${API}/api/rpc/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
      .then((r) => r.json())
      .then((data) => ({ data, error: null }))
      .catch((error) => ({ data: null, error }));
  },
};
