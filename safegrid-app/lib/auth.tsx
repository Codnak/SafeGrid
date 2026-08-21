'use client';
import { useState, useEffect, createContext, useContext } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserRecord, UserRole } from './types';

interface AuthContextValue {
  user: User | null;
  userRecord: UserRecord | null;
  role: UserRole | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  userRecord: null,
  role: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userRecord, setUserRecord] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            setUserRecord({
              uid: firebaseUser.uid,
              email: data.email || firebaseUser.email || '',
              displayName: data.displayName || firebaseUser.displayName || 'User',
              role: data.role || 'reporter',
              campusZone: data.campusZone || null,
              lastKnownLocation: data.lastKnownLocation || null,
              trustScore: data.trustScore ?? 100,
              createdAt: data.createdAt?.toDate() || new Date(),
            });
          } else {
            // Auto-create user doc for new sign-ins
            const newUser: Omit<UserRecord, 'uid'> = {
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              role: 'reporter',
              campusZone: null,
              lastKnownLocation: null,
              trustScore: 100,
              createdAt: new Date(),
            };
            await setDoc(userRef, { ...newUser, uid: firebaseUser.uid, createdAt: serverTimestamp() });
            setUserRecord({ uid: firebaseUser.uid, ...newUser });
          }
        } catch (err) {
          console.error('Failed to load user record', err);
        }
      } else {
        setUserRecord(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <AuthContext.Provider value={{ user, userRecord, role: userRecord?.role || null, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
