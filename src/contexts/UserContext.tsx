import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, mockUsers } from '../types/User';

interface UserContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  availableUsers: User[];
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[0]); // Default to admin

  return (
    <UserContext.Provider value={{ currentUser, setCurrentUser, availableUsers: mockUsers }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
