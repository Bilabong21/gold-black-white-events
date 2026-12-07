import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";

interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
  avatarUrl: string | null;
  secretaryScope: string | null;
  secretaryScopeValue: string | null;
  isSuperAdmin: boolean;
}

interface AuthContextType {
  user: any | null;
  session: any | null;
  loading: boolean;
  isSecretary: boolean;
  /** Always false in the frontend app — admins use the separate admin console */
  isAdmin: boolean;
  isApproved: boolean;
  profile: Profile | null;
  signOut: () => Promise<void>;
  /** Immediately re-fetches the session and profile. Call after login to avoid needing a reload. */
  refreshSession: () => Promise<void>;
  /** Returns true if the secretary is assigned to the given category id */
  isSecretaryFor: (categoryId: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isSecretary: false,
  isAdmin: false,
  isApproved: false,
  profile: null,
  signOut: async () => {},
  refreshSession: async () => {},
  isSecretaryFor: () => false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  // Fetch profile data via GraphQL and map to camelCase Profile interface
  const fetchProfile = async () => {
    try {
      const data = await api.graphql('query { me { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue isSuperAdmin createdAt } }');
      if (data?.me) {
        setProfile(data.me as Profile);
      } else {
        setProfile(null);
      }
    } catch {
      setProfile(null);
    }
  };

  /**
   * Re-fetches the current session and profile immediately.
   * Call this right after a successful login so the UI reflects
   * the new auth state without requiring a page reload.
   */
  const refreshSession = async () => {
    const { data: { session: newSession } } = await api.auth.getSession();
    setSession(newSession);
    setUser(newSession?.user ?? null);
    if (newSession?.user) {
      await fetchProfile();
    } else {
      setProfile(null);
    }
  };

  useEffect(() => {
    // Initialise from any existing session
    api.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile();
      setLoading(false);
    });

    // Keep in sync with auth state changes.
    // The API event bus now fires SIGNED_IN immediately when signInWithPassword
    // succeeds, so the context updates without a page reload.
    const { data: { subscription } } = api.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        // Profile fields are embedded in the session user object from signInWithPassword,
        // so we can apply them directly for instant feedback, then also fetch
        // fresh profile data to stay in sync.
        if (session.user?.role) {
          setProfile(session.user as Profile);
        }
        fetchProfile();
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const signOut = async () => {
    await api.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const isSecretary = profile?.role === 'secretary';
  const isAdmin = profile?.role === 'administrator' || profile?.role === 'moderator';
  const isApproved = isSecretary && profile?.status === 'approved';

  const isSecretaryFor = (categoryId: string) => {
    if (!isApproved) return false;
    return profile?.secretaryScope === 'category' &&
           profile?.secretaryScopeValue === categoryId;
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      isSecretary,
      isAdmin,
      isApproved,
      profile,
      signOut,
      refreshSession,
      isSecretaryFor,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
