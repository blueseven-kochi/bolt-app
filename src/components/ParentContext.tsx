import React, { createContext, useContext, useEffect, useState } from "react";

interface ChildInfo {
  name: string;
  birthDate: string;
  ageGroup: string;
  schoolName: string;
}

interface ParentInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  firstChild?: ChildInfo;
}

interface ParentContextType {
  parent: ParentInfo | null;
  setParent: (parent: ParentInfo) => void;
  clearParent: () => void;
}

const ParentContext = createContext<ParentContextType | undefined>(undefined);

export const ParentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [parent, setParentState] = useState<ParentInfo | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("parentInfo");
    if (stored) {
      try {
        setParentState(JSON.parse(stored));
      } catch (error) {
        console.error("Failed to parse stored parent info:", error);
      }
    }
  }, []);

  const setParent = (parentInfo: ParentInfo) => {
    setParentState(parentInfo);
    localStorage.setItem("parentInfo", JSON.stringify(parentInfo));
  };

  const clearParent = () => {
    setParentState(null);
    localStorage.removeItem("parentInfo");
  };

  const value: ParentContextType = {
    parent,
    setParent,
    clearParent,
  };

  return (
    <ParentContext.Provider value={value}>{children}</ParentContext.Provider>
  );
};

/** Hook paired with ParentProvider; separate export triggers react-refresh lint without splitting files. */
// eslint-disable-next-line react-refresh/only-export-components -- hook is colocated with provider
export const useParent = () => {
  const context = useContext(ParentContext);
  if (context === undefined) {
    throw new Error("useParent must be used within ParentProvider");
  }
  return context;
};
