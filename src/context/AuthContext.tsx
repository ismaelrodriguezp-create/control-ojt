// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider } from "firebase/auth";
import { auth, googleAuthProvider } from "../lib/firebase.ts";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authError: string | null;
  accessToken: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
  getAuthHeader: () => Promise<Record<string, string>>;
  getGoogleAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        setAuthError(null);
        // Synchronize user profile with backend SQL database
        try {
          const token = await currentUser.getIdToken();
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
          });
          if (!res.ok) {
            console.error("Failed to register/sync supervisor on backend database");
          }
        } catch (error) {
          console.error("Error synchronizing supervisor account:", error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    setAuthError(null);
    try {
      googleAuthProvider.addScope("https://www.googleapis.com/auth/spreadsheets.readonly");
      const result = await signInWithPopup(auth, googleAuthProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
      }
    } catch (error: any) {
      console.error("Firebase Sign-In error:", error);
      if (error?.code === "auth/popup-closed-by-user") {
        setAuthError("La ventana de inicio de sesión fue cerrada por el usuario o bloqueada por el navegador. Si usas el panel de previsualización de AI Studio, te recomendamos abrir la aplicación en una pestaña nueva usando el botón en la esquina superior derecha.");
      } else if (error?.code === "auth/popup-blocked") {
        setAuthError("El navegador bloqueó la ventana emergente de inicio de sesión. Por favor, habilita los popups para este sitio o abre la aplicación en una pestaña nueva.");
      } else {
        setAuthError(`Error de autenticación: ${error?.message || "Ocurrió un error inesperado al intentar iniciar sesión."}`);
      }
      throw error;
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setAccessToken(null);
    } catch (error) {
      console.error("Firebase Sign-Out error:", error);
      throw error;
    }
  };

  const getGoogleAccessToken = async (): Promise<string | null> => {
    if (accessToken) return accessToken;
    try {
      googleAuthProvider.addScope("https://www.googleapis.com/auth/spreadsheets.readonly");
      const result = await signInWithPopup(auth, googleAuthProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
        return credential.accessToken;
      }
    } catch (error: any) {
      console.error("Failed to get Google access token:", error);
      if (error?.code === "auth/popup-closed-by-user") {
        setAuthError("La ventana de inicio de sesión de Google fue cerrada por el usuario. Si estás en AI Studio, por favor abre la aplicación en una pestaña nueva para evitar bloqueos.");
      } else {
        setAuthError(`Error al obtener acceso a Google Sheets: ${error?.message || "Ocurrió un error."}`);
      }
    }
    return null;
  };

  const clearAuthError = () => setAuthError(null);

  const getAuthHeader = async (): Promise<Record<string, string>> => {
    if (!auth.currentUser) return {};
    try {
      const token = await auth.currentUser.getIdToken();
      return {
        "Authorization": `Bearer ${token}`,
      };
    } catch (error) {
      console.error("Failed to get auth token:", error);
      return {};
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, authError, accessToken, login, logout, clearAuthError, getAuthHeader, getGoogleAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
