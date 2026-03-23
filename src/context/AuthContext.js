import React, { createContext, useContext, useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";

const AuthContext = createContext({});
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser]               = useState(null);
  const [userRole, setUserRole]       = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          const data = snap.exists() ? snap.data() : {};
          const profile = { uid: firebaseUser.uid, email: firebaseUser.email, ...data };
          setUser(firebaseUser);
          setUserProfile(profile);
          setUserRole(data.role || "customer");
        } catch {
          setUser(firebaseUser);
          setUserRole("customer");
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setUserRole(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      // Check if account is locked
      const snap = await getDoc(doc(db, "users", cred.user.uid));
      const data = snap.exists() ? snap.data() : {};
      if (data.locked === true) {
        await signOut(auth);
        return { success: false, error: "Tài khoản của bạn đã bị khoá. Vui lòng liên hệ quản trị viên." };
      }
      return { success: true };
    } catch (e) {
      const msg = {
        "auth/user-not-found":      "Email không tồn tại",
        "auth/wrong-password":      "Mật khẩu không đúng",
        "auth/invalid-credential":  "Email hoặc mật khẩu không đúng",
        "auth/invalid-email":       "Email không hợp lệ",
        "auth/too-many-requests":   "Quá nhiều lần thử, thử lại sau",
      }[e.code] || e.message;
      return { success: false, error: msg };
    }
  };

  const register = async (email, password, name, role = "customer") => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", cred.user.uid), {
        name,
        email,
        role,
        createdAt: serverTimestamp(),
      });
      return { success: true };
    } catch (e) {
      const msg = {
        "auth/email-already-in-use": "Email đã được sử dụng",
        "auth/invalid-email":        "Email không hợp lệ",
        "auth/weak-password":        "Mật khẩu tối thiểu 6 ký tự",
      }[e.code] || e.message;
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, userRole, userProfile, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
