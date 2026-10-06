import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();
const teacherEmail = 'johnmichael_perez@southville.edu.ph';

const resolveRole = (email, role) => {
  if (email?.trim().toLowerCase() === teacherEmail) return 'teacher';
  return role === 'parent' ? 'student' : role;
};

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const googleRoleRef = useRef('student');

  useEffect(() => {
    let unsubscribeDoc = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setRole(resolveRole(currentUser.email, null));
        
        const userDocRef = doc(db, 'users', currentUser.uid);
        
        // Use onSnapshot to automatically update role if changed in Firestore
        unsubscribeDoc = onSnapshot(userDocRef, async (userDocSnap) => {
          if (userDocSnap.exists()) {
            const profileRole = userDocSnap.data().role;
            setRole(resolveRole(currentUser.email, profileRole));
            setLoading(false);
          } else {
            const isGoogle = currentUser.providerData.some(p => p.providerId === 'google.com');
            if (isGoogle) {
              await setDoc(userDocRef, {
                email: currentUser.email,
                role: resolveRole(currentUser.email, googleRoleRef.current),
                createdAt: new Date().toISOString()
              });
            } else {
              setRole(resolveRole(currentUser.email, null));
              setLoading(false);
            }
          }
        });
      } else {
        setUser(null);
        setRole(null);
        setLoading(false);
        if (unsubscribeDoc) unsubscribeDoc();
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password, role) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const accountRole = resolveRole(email, role === 'teacher' ? 'teacher' : 'student');
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      email,
      role: accountRole,
      createdAt: new Date().toISOString()
    });
    return userCredential;
  };

  const loginWithGoogle = async (newUserRole = 'student') => {
    googleRoleRef.current = newUserRole === 'teacher' ? 'teacher' : 'student';
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  };

  const logout = () => {
    return signOut(auth);
  };

  const value = {
    user,
    role,
    login,
    signup,
    loginWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
