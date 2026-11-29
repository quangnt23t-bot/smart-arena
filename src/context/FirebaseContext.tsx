import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  subscribeLeaderboard,
  subscribePublishedAssessments,
  subscribeStudentSubmissions,
  subscribeTeacherSubmissions,
} from '../services/firestoreSync';
import {
  ExamSubmission,
  LeaderboardMember,
  PeriodicAssessment,
} from '../types/game';

export type CloudSyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  syncStatus: CloudSyncStatus;
  setSyncStatus: (status: CloudSyncStatus) => void;
  lastSyncedAt: string | null;
  setLastSyncedAt: (iso: string | null) => void;
  cloudLeaderboard: LeaderboardMember[];
  cloudAssessments: Array<PeriodicAssessment & { teacherUid?: string }>;
  cloudSubmissions: ExamSubmission[];
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('offline');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudLeaderboard, setCloudLeaderboard] = useState<LeaderboardMember[]>([]);
  const [cloudAssessments, setCloudAssessments] = useState<
    Array<PeriodicAssessment & { teacherUid?: string }>
  >([]);
  const [studentSubs, setStudentSubs] = useState<ExamSubmission[]>([]);
  const [teacherSubs, setTeacherSubs] = useState<ExamSubmission[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSyncStatus('offline');
        setCloudLeaderboard([]);
        setCloudAssessments([]);
        setStudentSubs([]);
        setTeacherSubs([]);
      }
    });
    return () => unsub();
  }, []);

  // Attach real-time Firestore listeners ONLY after auth is ready and user is authenticated
  useEffect(() => {
    if (!authReady || !user) return;

    const unsubBoard = subscribeLeaderboard(
      (rows) => setCloudLeaderboard(rows),
      (err) => setFatalError(err)
    );
    const unsubAssessments = subscribePublishedAssessments(
      (items) => setCloudAssessments(items),
      (err) => setFatalError(err)
    );
    const unsubStuSubs = subscribeStudentSubmissions(
      user.uid,
      (items) => setStudentSubs(items),
      (err) => setFatalError(err)
    );
    const unsubTeachSubs = subscribeTeacherSubmissions(
      user.uid,
      (items) => setTeacherSubs(items),
      (err) => setFatalError(err)
    );

    return () => {
      unsubBoard();
      unsubAssessments();
      unsubStuSubs();
      unsubTeachSubs();
    };
  }, [authReady, user]);

  const cloudSubmissions = useMemo(() => {
    const map = new Map<string, ExamSubmission>();
    for (const s of [...teacherSubs, ...studentSubs]) {
      map.set(s.id, s);
    }
    return Array.from(map.values());
  }, [studentSubs, teacherSubs]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Không thể đăng nhập bằng Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setSyncStatus('offline');
      setLastSyncedAt(null);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  if (fatalError) {
    throw fatalError;
  }

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        authBusy,
        authError,
        syncStatus,
        setSyncStatus,
        lastSyncedAt,
        setLastSyncedAt,
        cloudLeaderboard,
        cloudAssessments,
        cloudSubmissions,
        signInWithGoogle,
        signOutUser,
        clearAuthError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
