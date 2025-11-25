import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import api from '../../services/api'; // Import api để gọi resend
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Avatar,
  InputAdornment,
  Fade,
  CircularProgress
} from '@mui/material';

// Icons
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  paperBg: '#FFFFFF',
  inputBg: '#F4F7FE'
};

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // State hiển thị nút gửi lại email
  const [showResendLink, setShowResendLink] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setShowResendLink(false); // Reset trạng thái

    try {
      const data = await authService.login(formData.username, formData.password);
      
      if (data.role === 'Admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Đăng nhập thất bại';
      setError(errorMessage);
      
      // Kiểm tra nếu lỗi do tài khoản chưa kích hoạt
      if (errorMessage.toLowerCase().includes("khóa") || errorMessage.toLowerCase().includes("kích hoạt")) {
          setShowResendLink(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
      const emailToResend = prompt("Nhập email bạn đã đăng ký để nhận link kích hoạt:");
      if (!emailToResend) return;

      try {
          await api.post('/auth/resend-verification', JSON.stringify(emailToResend), {
               headers: { 'Content-Type': 'application/json' }
          });
          alert("Email kích hoạt đã được gửi lại. Vui lòng kiểm tra hộp thư.");
          setShowResendLink(false);
          setError("");
      } catch (e) {
          alert(e.response?.data?.message || "Không thể gửi email. Vui lòng thử lại.");
      }
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: COLORS.background,
        py: 4 
      }}
    >
      <Container maxWidth="xs">
        <Fade in={true} timeout={800}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              borderRadius: '24px',
              boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)',
              backgroundColor: COLORS.paperBg,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            {/* Logo Section */}
            <Avatar 
              sx={{ 
                m: 1, 
                bgcolor: COLORS.primary, 
                width: 56, 
                height: 56,
                boxShadow: '0 4px 12px rgba(67, 24, 255, 0.3)' 
              }}
            >
              <DirectionsCarIcon fontSize="large" />
            </Avatar>
            
            <Typography component="h1" variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark, mt: 1 }}>
              Chào mừng trở lại!
            </Typography>
            
            <Typography variant="body2" sx={{ color: COLORS.secondary, mb: 3, textAlign: 'center' }}>
              Đăng nhập để quản lý thuê xe của bạn
            </Typography>

            {error && (
              <Fade in={!!error}>
                <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: '12px' }}>
                  {error}
                  {/* Link Gửi lại Email Kích hoạt */}
                  {showResendLink && (
                      <Box sx={{ mt: 1 }}>
                          <Link 
                              component="button"
                              variant="body2"
                              onClick={handleResendEmail}
                              style={{ color: '#d32f2f', fontWeight: 'bold', textDecoration: 'underline', cursor: 'pointer' }}
                          >
                              Gửi lại email kích hoạt?
                          </Link>
                      </Box>
                  )}
                </Alert>
              </Fade>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Tên đăng nhập"
                name="username"
                autoComplete="username"
                autoFocus
                value={formData.username}
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: COLORS.secondary }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                }}
              />
              
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Mật khẩu"
                type="password"
                id="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: COLORS.secondary }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                }}
              />

              {/* Link Quên mật khẩu */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                  <Link 
                      to="/forgot-password" 
                      style={{ 
                          textDecoration: 'none', 
                          color: COLORS.primary, 
                          fontSize: '0.875rem',
                          fontWeight: 600 
                      }}
                  >
                      Quên mật khẩu?
                  </Link>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                startIcon={!loading && <LoginIcon />}
                sx={{ 
                  mt: 3, 
                  mb: 2, 
                  py: 1.5,
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  textTransform: 'none',
                  bgcolor: COLORS.primary,
                  boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)',
                  '&:hover': {
                    bgcolor: '#3311DB',
                    boxShadow: '0 6px 20px 0 rgba(67, 24, 255, 0.23)'
                  }
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Đăng nhập'}
              </Button>
              
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography variant="body2" sx={{ color: COLORS.secondary }}>
                  Chưa có tài khoản?{' '}
                  <Link 
                    to="/register" 
                    style={{ 
                      textDecoration: 'none', 
                      color: COLORS.primary, 
                      fontWeight: 600 
                    }}
                  >
                    Đăng ký ngay
                  </Link>
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
}

export default Login;