import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { selectUserRole, type AppRole } from '@/lib/userRole';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  userRole: AppRole | null;
  profileName: string | null;
  isAdmin: boolean;
  isPropertyOwner: boolean;
  isConfigured: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshRole: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<AppRole | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);

  const loadUserProfileAndRole = useCallback(async (userId: string) => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_active, full_name')
        .eq('id', userId)
        .maybeSingle();

      if (profile?.is_active === false) {
        await supabase.auth.signOut();
        setUserRole(null);
        setProfileName(null);
        setLoading(false);
        return;
      }

      if (profile?.full_name) {
        setProfileName(profile.full_name);
      }

      const { data: roles, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching user role:', error);
        setUserRole('guest');
      } else {
        setUserRole(selectUserRole((roles ?? []).map((r) => r.role)) ?? 'guest');
      }
    } catch (err) {
      console.error('Auth profile sync error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    // Subscribe first to catch real-time session changes, token refreshes, and sign-outs
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        setProfileName(
          (nextSession.user.user_metadata?.full_name as string | undefined) || null
        );
        // Defer Supabase query to prevent auth lock deadlock
        window.setTimeout(() => {
          if (isMounted) loadUserProfileAndRole(nextSession.user.id);
        }, 0);
      } else {
        setUserRole(null);
        setProfileName(null);
        setLoading(false);
      }
    });

    // Hydrate existing persistent session on launch
    supabase.auth.getSession().then(({ data: { session: existing } }) => {
      if (!isMounted) return;
      setSession(existing);
      setUser(existing?.user ?? null);
      if (existing?.user) {
        setProfileName(
          (existing.user.user_metadata?.full_name as string | undefined) || null
        );
        loadUserProfileAndRole(existing.user.id);
      } else {
        setLoading(false);
      }
    });

    // Cross-tab & PWA window session synchronization
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'bapusvilla-auth-session') {
        supabase.auth.getSession().then(({ data: { session: synced } }) => {
          if (!isMounted) return;
          setSession(synced);
          setUser(synced?.user ?? null);
          if (synced?.user) {
            loadUserProfileAndRole(synced.user.id);
          } else {
            setUserRole(null);
            setProfileName(null);
          }
        });
      }
    };
    window.addEventListener('storage', handleStorage);

    // Refresh session when app returns to foreground on Android
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        supabase.auth.getSession().then(({ data: { session: fresh } }) => {
          if (!isMounted) return;
          if (fresh?.user?.id !== user?.id) {
            setSession(fresh);
            setUser(fresh?.user ?? null);
            if (fresh?.user) {
              loadUserProfileAndRole(fresh.user.id);
            } else {
              setUserRole(null);
              setProfileName(null);
            }
          }
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadUserProfileAndRole]);

  const signUp = async (email: string, password: string, fullName: string) => {
    const redirectUrl = `${window.location.origin}/`;
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
        },
      },
    });
    return { error: error as Error | null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUserRole(null);
    setProfileName(null);
  };

  const refreshRole = async () => {
    if (user) {
      await loadUserProfileAndRole(user.id);
    }
  };

  const isAdmin = userRole === 'admin';
  const isPropertyOwner = userRole === 'property_owner' || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        userRole,
        profileName,
        isAdmin,
        isPropertyOwner,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        refreshRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
