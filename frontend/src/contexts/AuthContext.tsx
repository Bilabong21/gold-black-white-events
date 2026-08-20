import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/data/categories";

interface AuthContextType {
  user: any | null;
  session: any | null;
  loading: boolean;
  isAdmin: boolean;
  isSecretary: boolean; // legacy convenience (any category)
  secretaryCategories: string[];
  isSecretaryFor: (categoryId: string) => boolean;
  isApproved: boolean;
  profile: { first_name: string; last_name: string; phone: string; status?: string; role?: string } | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isAdmin: false,
  isSecretary: false,
  isApproved: false,
  profile: null,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSecretary, setIsSecretary] = useState(false);
  const [secretaryCategories, setSecretaryCategories] = useState<string[]>([]);
  const [profile, setProfile] = useState<{ first_name: string; last_name: string; phone: string; status?: string; role?: string } | null>(null);

  const checkRoles = async (userId: string, email: string) => {
    // Check admin role from user_roles table
    const { data } = await api.rpc('has_role', { _user_id: userId, _role: 'admin' });
    setIsAdmin(!!data);
    // Secretary check: match email against category secretary emails
    const lower = email.toLowerCase();
    const matches = CATEGORIES.filter((cat) => (cat.secretaryEmails || []).some((e) => e.toLowerCase() === lower)).map((c) => c.id);
    setSecretaryCategories(matches);
    setIsSecretary(matches.length > 0);
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await api
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    setProfile(data);
  };

  useEffect(() => {
    const subscription = api.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => {
          checkRoles(session.user.id, session.user.email || '');
          fetchProfile(session.user.id);
        }, 0);
      } else {
        setIsAdmin(false);
        setIsSecretary(false);
        setSecretaryCategories([]);
        setProfile(null);
      }
      setLoading(false);
    });

    api.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        checkRoles(session.user.id, session.user.email || '');
        fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription?.unsubscribe?.();
  }, []);

  const signOut = async () => {
    await api.auth.signOut();
  };

  const isApproved = profile?.status === 'approved' || isAdmin;

  const isSecretaryFor = (categoryId: string) => secretaryCategories.includes(categoryId) || (profile?.role === 'secretary' && profile.status === 'approved');

  return (
    <AuthContext.Provider value={{ user, session, loading, isAdmin, isSecretary: isSecretary || (profile?.role === 'secretary' && profile.status === 'approved'), secretaryCategories, isSecretaryFor, isApproved, profile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
