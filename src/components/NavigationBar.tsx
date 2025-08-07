import React, { useState, useCallback, memo } from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Avatar, Chip, Badge, Menu, MenuItem, Divider } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { Dashboard, Calculate, Rocket, SwapHoriz } from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { Permission } from '../types/User';

const glassmorphismStyles = {
  background: 'rgba(255,255,255,0.1)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.2)',
};

const buttonBaseStyles = {
  borderRadius: '12px',
  px: 3,
  py: 1,
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(255,255,255,0.1)',
    transform: 'translateY(-1px)',
  },
};

const NavigationBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, setCurrentUser, availableUsers } = useUser();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleUserMenuClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  }, []);

  const handleUserMenuClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const handleUserChange = useCallback((userId: string) => {
    const selectedUser = availableUsers.find(user => user.id === userId);
    if (selectedUser) {
      setCurrentUser(selectedUser);
    }
    handleUserMenuClose();
  }, [availableUsers, setCurrentUser, handleUserMenuClose]);

  const getPermissionColor = useCallback((permission: Permission): string => {
    switch (permission) {
      case 'admin': return '#f44336';
      case 'analyst': return '#ff9800';
      case 'viewer': return '#4caf50';
      default: return '#666';
    }
  }, []);

  const getPermissionBadge = useCallback((permission: Permission): string => {
    switch (permission) {
      case 'admin': return 'A';
      case 'analyst': return 'AN';
      case 'viewer': return 'V';
      default: return 'U';
    }
  }, []);

  return (
    <AppBar
      position="static"
      sx={{
        background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 50%, #0d47a1 100%)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      }}
    >
      <Toolbar sx={{ minHeight: '70px !important', px: 3 }}>
        {/* Logo and Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Rocket sx={{ color: 'white', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              component="div"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: '1.25rem',
              }}
            >
              SpaceX Energy Hub
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255,255,255,0.8)',
                fontSize: '0.75rem',
                fontWeight: 400,
              }}
            >
              Advanced Analytics Platform
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Navigation Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 3 }}>
          <Button
            color="inherit"
            onClick={() => navigate('/')}
            startIcon={<Dashboard />}
            aria-label="Go to dashboard"
            sx={{
              ...buttonBaseStyles,
              background: location.pathname === '/' ? 'rgba(255,255,255,0.15)' : 'transparent',
              backdropFilter: location.pathname === '/' ? 'blur(10px)' : 'none',
              border: location.pathname === '/' ? '1px solid rgba(255,255,255,0.2)' : '1px solid transparent',
            }}
          >
            Dashboard
          </Button>
          <Button
            color="inherit"
            onClick={() => navigate('/calculator')}
            startIcon={<Calculate />}
            aria-label="Go to calculator"
            sx={{
              ...buttonBaseStyles,
              background: location.pathname === '/calculator' ? 'rgba(255,255,255,0.15)' : 'transparent',
              backdropFilter: location.pathname === '/calculator' ? 'blur(10px)' : 'none',
              border: location.pathname === '/calculator' ? '1px solid rgba(255,255,255,0.2)' : '1px solid transparent',
            }}
          >
            Calculator
          </Button>
        </Box>

        {/* User Switcher */}
        <Box sx={{ mr: 3 }}>
          <Button
            id="user-menu-button"
            aria-controls={open ? 'user-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
            color="inherit"
            startIcon={<SwapHoriz />}
            onClick={handleUserMenuClick}
            sx={{
              ...buttonBaseStyles,
              ...glassmorphismStyles,
            }}
          >
            Switch User
          </Button>
          <Menu
            id="user-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={handleUserMenuClose}
            slotProps={{
              list: {
                'aria-labelledby': 'user-menu-button',
              },
              paper: {
                sx: {
                  mt: 1,
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                  minWidth: 250,
                },
              },
            }}
          >
            {availableUsers.map((user, index) => (
              <Box key={user.id}>
                <MenuItem
                  onClick={() => handleUserChange(user.id)}
                  selected={user.id === currentUser.id}
                  sx={{
                    py: 2,
                    px: 3,
                    borderRadius: '8px',
                    mx: 1,
                    my: 0.5,
                    '&:hover': {
                      background: 'rgba(25, 118, 210, 0.08)',
                    },
                    '&.Mui-selected': {
                      background: 'rgba(25, 118, 210, 0.12)',
                      '&:hover': {
                        background: 'rgba(25, 118, 210, 0.16)',
                      },
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        background: `linear-gradient(135deg, ${getPermissionColor(user.permission)}30, ${getPermissionColor(user.permission)}60)`,
                        color: getPermissionColor(user.permission),
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                      }}
                    >
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
                        {user.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#666' }}>
                        {user.role}
                      </Typography>
                    </Box>
                    <Chip
                      label={user.permission.toUpperCase()}
                      size="small"
                      sx={{
                        backgroundColor: getPermissionColor(user.permission),
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '0.65rem',
                        height: 20,
                      }}
                    />
                  </Box>
                </MenuItem>
                {index < availableUsers.length - 1 && <Divider sx={{ mx: 2 }} />}
              </Box>
            ))}
          </Menu>
        </Box>

        {/* User Profile */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            borderRadius: '16px',
            px: 2,
            py: 1,
            transition: 'all 0.3s ease',
            ...glassmorphismStyles,
          }}
          role="status"
          aria-label="Current user profile"
        >
          <Box sx={{ position: 'relative' }}>
            <Avatar
              sx={{
                width: 40,
                height: 40,
                background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                border: `2px solid ${getPermissionColor(currentUser.permission)}`,
              }}
            >
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </Avatar>
            <Badge
              badgeContent={getPermissionBadge(currentUser.permission)}
              sx={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                '& .MuiBadge-badge': {
                  backgroundColor: getPermissionColor(currentUser.permission),
                  color: 'white',
                  fontSize: '0.65rem',
                  fontWeight: 'bold',
                  minWidth: 18,
                  height: 18,
                  borderRadius: '50%',
                  border: '2px solid white',
                },
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography
              variant="body2"
              sx={{
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 600,
                lineHeight: 1.2,
              }}
            >
              {currentUser.name}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255,255,255,0.8)',
                fontSize: '0.7rem',
                fontWeight: 400,
                lineHeight: 1,
              }}
            >
              {currentUser.role}
            </Typography>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default memo(NavigationBar);
