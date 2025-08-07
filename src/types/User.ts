export type Permission = 'admin' | 'analyst' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  permission: Permission;
  department: string;
}

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Alex',
    email: 'alex@sensorfact.com',
    role: 'Energy Systems Administrator',
    permission: 'admin',
    department: 'Energy Management',
  },
  {
    id: '2',
    name: 'Miftah',
    email: 'miftah@sensorfact.com',
    role: 'Data Analyst',
    permission: 'analyst',
    department: 'Analytics',
  },
  {
    id: '3',
    name: 'Abhishek Bhaikatti',
    email: 'abhishek@sensorfact.com',
    role: 'Business Viewer',
    permission: 'viewer',
    department: 'Operations',
  },
];

export const currentUser: User = mockUsers[0];
