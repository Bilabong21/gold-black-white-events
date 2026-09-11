import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";

interface AuthContextType {
  user: any | null;
  session: any | null;
  loading: boolean;
  isAdmin: boolean;
  isSecretary: boolean;
  isApproved: boolean;
  profile: { first_name: string; last_name: string; phone: string; status?: string } | null;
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
  const [profile, setProfile] = useState<{ first_name: string; last_name: string; phone: string; status?: string } | null>(null);

  const checkRoles = async (userId: string, email: string) => {
    // Check admin role from user_roles table
    const { data } = await api.rpc('has_role', { _user_id: userId, _role: 'admin' });
    setIsAdmin(!!data);
    // Secretary check: email contains "secretary"
    setIsSecretary(email.toLowerCase().includes('secretary'));
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await api
      .from('profiles')
      .select('first_name, last_name, phone, status')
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

  return (
    <AuthContext.Provider value={{ user, session, loading, isAdmin, isSecretary, isApproved, profile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
