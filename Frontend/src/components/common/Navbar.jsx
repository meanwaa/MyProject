import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import api from '../../services/api';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  Tooltip,
  Divider,
  ListItemIcon,
  Fade
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import ListAltIcon from '@mui/icons-material/ListAlt';

// Bảng màu
const COLORS = {
  primary: '#4318FF',
  textActive: '#2B3674',
  textInactive: '#A3AED0',
  bgBlur: 'rgba(255, 255, 255, 0.8)',
  divider: '#F4F7FE'
};

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();

  // State quản lý menu thả xuống
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null); 

  // Load avatar 
  useEffect(() => {
    const loadAvatar = async () => {
      if (user && !isAdmin) {
        try {
          const response = await api.get('/Customers/my-profile');
          if (response.data.avatarUrl) {
            // Xử lý đường dẫn ảnh tương đối/tuyệt đối
            const baseURL = api.defaults.baseURL.replace('/api', '');
            const fullUrl = response.data.avatarUrl.startsWith('http') 
              ? response.data.avatarUrl 
              : `${baseURL}${response.data.avatarUrl}`;
            setAvatarUrl(fullUrl);
          }
        } catch (err) {
          console.error('Error loading avatar:', err);
        }
      }
    };

    loadAvatar();
  }, [user, isAdmin]);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = () => {
    handleCloseUserMenu();
    authService.logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const adminPages = [
    { title: 'Trang chủ', path: '/admin/dashboard' },
    { title: 'Quản lý đặt xe', path: '/admin/bookings' },
    { title: 'Hợp đồng', path: '/admin/contracts' },
    { title: 'Kho xe', path: '/admin/vehicles' },
    { title: 'Khách hàng', path: '/admin/customers' },
  ];

  const userPages = [
    { title: 'Trang chủ', path: '/user/dashboard' },
    { title: 'Danh sách xe', path: '/catalog' }, // <--- THÊM MỚI Ở ĐÂY
    { title: 'Đặt xe ngay', path: '/user/booking' },
    { title: 'Lịch sử đặt', path: '/user/my-bookings' },
    { title: 'Hợp đồng của tôi', path: '/user/my-contracts' },
  ];

  const pages = isAdmin ? adminPages : userPages;

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{
        backgroundColor: COLORS.bgBlur,
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
        transition: 'all 0.3s ease',
        zIndex: 1100,
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ height: '80px' }}>
          
          {/* --- LOGO SECTION --- */}
          <Box 
            component={Link} 
            to={isAdmin ? "/admin/dashboard" : "/user/dashboard"}
            sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                textDecoration: 'none', 
                mr: 4,
                transition: 'opacity 0.2s',
                '&:hover': { opacity: 0.8 }
            }}
          >
            <Avatar sx={{ bgcolor: COLORS.primary, mr: 1.5, width: 40, height: 40 }}>
                <DirectionsCarIcon sx={{ fontSize: 24 }} />
            </Avatar>
            <Typography
                variant="h6"
                noWrap
                sx={{
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    fontWeight: 800,
                    color: COLORS.textActive,
                    letterSpacing: '-0.5px',
                    fontSize: '1.3rem'
                }}
            >
                SWEP
            </Typography>
          </Box>

          {/* --- NAVIGATION LINKS (CENTER) --- */}
          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {user && pages.map((page) => {
              const active = isActive(page.path);
              return (
                <Button
                    key={page.title}
                    component={Link}
                    to={page.path}
                    disableRipple
                    sx={{
                        my: 2,
                        px: 2,
                        color: active ? COLORS.primary : COLORS.textInactive,
                        fontWeight: active ? 700 : 600,
                        fontSize: '0.95rem',
                        textTransform: 'none',
                        borderRadius: '12px',
                        position: 'relative',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            color: COLORS.primary,
                            backgroundColor: 'rgba(67, 24, 255, 0.04)',
                        }
                    }}
                >
                    {page.title}
                    {active && (
                        <Box sx={{
                            position: 'absolute',
                            bottom: 6,
                            width: 4,
                            height: 4,
                            borderRadius: '50%',
                            bgcolor: COLORS.primary
                        }} />
                    )}
                </Button>
              );
            })}
          </Box>

          {/* --- USER PROFILE --- */}
          {user && (
            <Box sx={{ flexGrow: 0, ml: 2 }}>
              <Tooltip title="Cài đặt tài khoản">
                <IconButton 
                    onClick={handleOpenUserMenu} 
                    sx={{ 
                        p: 0.5, 
                        border: `2px solid ${Boolean(anchorElUser) ? COLORS.primary : 'transparent'}`,
                        transition: 'all 0.2s'
                    }}
                >
                  <Avatar 
                    alt={user.fullName} 
                    src={avatarUrl} 
                    sx={{ 
                        bgcolor: COLORS.textActive,
                        width: 42, 
                        height: 42,
                        fontSize: '1rem',
                        fontWeight: 'bold'
                    }}
                  >
                    {!avatarUrl && (user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U')}
                  </Avatar>
                </IconButton>
              </Tooltip>
              
              <Menu
                sx={{ mt: '50px' }}
                id="menu-appbar"
                anchorEl={anchorElUser}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                keepMounted
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
                TransitionComponent={Fade}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: 'visible',
                        filter: 'drop-shadow(0px 20px 30px rgba(0,0,0,0.1))',
                        borderRadius: '16px',
                        minWidth: 220,
                        mt: 1.5,
                        border: '1px solid rgba(0,0,0,0.02)'
                    },
                }}
              >
                <Box sx={{ px: 3, py: 2 }}>
                    <Typography variant="subtitle2" sx={{ color: COLORS.textInactive, fontSize: '0.75rem', mb: 0.5 }}>
                        Xin chào,
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: COLORS.textActive }}>
                        {user.fullName}
                    </Typography>
                </Box>
                
                <Divider sx={{ my: 1, borderColor: COLORS.divider }} />

                <MenuItem component={Link} to="/user/profile" onClick={handleCloseUserMenu} sx={{ py: 1.5, px: 3 }}>
                  <ListItemIcon><PersonIcon fontSize="small" sx={{ color: COLORS.primary }} /></ListItemIcon>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>Hồ sơ cá nhân</Typography>
                </MenuItem>

                {!isAdmin && (
                    <MenuItem component={Link} to="/user/my-bookings" onClick={handleCloseUserMenu} sx={{ py: 1.5, px: 3 }}>
                        <ListItemIcon><ListAltIcon fontSize="small" sx={{ color: COLORS.primary }} /></ListItemIcon>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>Đơn hàng của tôi</Typography>
                    </MenuItem>
                )}

                <Divider sx={{ my: 1, borderColor: COLORS.divider }} />
                
                <MenuItem onClick={handleLogout} sx={{ py: 1.5, px: 3, color: '#E03137' }}>
                  <ListItemIcon><LogoutIcon fontSize="small" sx={{ color: '#E03137' }} /></ListItemIcon>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Đăng xuất</Typography>
                </MenuItem>
              </Menu>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;