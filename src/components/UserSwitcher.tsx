import React, { useCallback, useMemo } from 'react';
import { Select, MenuItem, FormControl, InputLabel, Box, Typography } from '@mui/material';
import { useUser } from '../contexts/UserContext';
import { Permission } from '../types/User';

/**
 * UserSwitcher component allows switching between different user accounts
 * with visual indication of permission levels
 */
const UserSwitcher = React.memo(() => {
  const { currentUser, setCurrentUser, availableUsers } = useUser();

  const handleUserChange = useCallback((userId: string) => {
    const selectedUser = availableUsers.find(user => user.id === userId);
    if (selectedUser) {
      setCurrentUser(selectedUser);
    }
  }, [availableUsers, setCurrentUser]);

  const getPermissionColor = useCallback((permission: Permission): string => {
    switch (permission) {
      case 'admin': return '#f44336';
      case 'analyst': return '#ff9800';
      case 'viewer': return '#4caf50';
      default: return '#666';
    }
  }, []);

  const selectStyles = useMemo(() => ({
    color: 'white',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
    '& .MuiSvgIcon-root': { color: 'white' }
  }), []);

  return (
    <Box sx={{ minWidth: 200 }}>
      <FormControl fullWidth size="small">
        <InputLabel sx={{ color: 'white' }} id="user-switcher-label">Switch User</InputLabel>
        <Select
          labelId="user-switcher-label"
          value={currentUser.id}
          onChange={(e) => handleUserChange(e.target.value as string)}
          sx={selectStyles}
          aria-label="Select user account"
        >
          {availableUsers.map((user) => (
            <MenuItem key={user.id} value={user.id}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  {user.name}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: getPermissionColor(user.permission),
                    textTransform: 'uppercase',
                    fontWeight: 'bold'
                  }}
                >
                  {user.permission} - {user.role}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
});

export default UserSwitcher;
