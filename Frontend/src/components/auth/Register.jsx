import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import {
  Container, Paper, TextField, Button, Typography, Box, Alert, Avatar, Fade, InputAdornment, CircularProgress, Grid
} from '@mui/material';

// Icons
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF', secondary: '#A3AED0', textDark: '#1B2559', background: '#F4F7FE', paperBg: '#FFFFFF',
};

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '', password: '', fullName: '', email: '', phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // State mới: Hiển thị thông báo thành công
  const [successMode, setSuccessMode] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.register(formData);
      // Thay vì chuyển trang ngay, hiển thị thông báo xác thực email
      setSuccessMode(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  // --- GIAO DIỆN KHI ĐĂNG KÝ THÀNH CÔNG ---
  if (successMode) {
      return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}>
            <Container maxWidth="xs">
                <Fade in={true}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', textAlign: 'center' }}>
                        <CheckCircleOutlineIcon sx={{ fontSize: 80, color: COLORS.success, mb: 2 }} />
                        <Typography variant="h5" fontWeight={800} gutterBottom>Đăng ký thành công!</Typography>
                        <Typography color="textSecondary" sx={{ mb: 3 }}>
                            Chúng tôi đã gửi một email xác thực đến <strong>{formData.email}</strong>. 
                            Vui lòng kiểm tra hộp thư (cả mục Spam) và bấm vào liên kết để kích hoạt tài khoản.
                        </Typography>
                        <Button component={Link} to="/login" variant="contained" fullWidth sx={{ borderRadius: '12px', bgcolor: COLORS.primary }}>
                            Quay về Đăng nhập
                        </Button>
                    </Paper>
                </Fade>
            </Container>
        </Box>
      );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background, py: 4 }}>
      <Container maxWidth="sm">
        <Fade in={true} timeout={800}>
          <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: '24px', boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)', backgroundColor: COLORS.paperBg, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Avatar sx={{ m: 1, bgcolor: COLORS.primary, width: 64, height: 64, boxShadow: '0 4px 12px rgba(67, 24, 255, 0.3)', mb: 2 }}>
              <HowToRegIcon fontSize="large" />
            </Avatar>
            <Typography component="h1" variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark, textAlign: 'center' }}>Tạo tài khoản mới</Typography>
            <Typography variant="body1" sx={{ color: COLORS.secondary, mb: 3, textAlign: 'center' }}>Tham gia cùng chúng tôi để trải nghiệm dịch vụ tốt nhất</Typography>

            {error && <Fade in={!!error}><Alert severity="error" sx={{ width: '100%', mb: 3, borderRadius: '12px' }}>{error}</Alert></Fade>}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth label="Tên đăng nhập" name="username" value={formData.username} onChange={handleChange} required InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Mật khẩu" name="password" type="password" value={formData.password} onChange={handleChange} required InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Họ và tên" name="fullName" value={formData.fullName} onChange={handleChange} required InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Số điện thoại" name="phone" value={formData.phone} onChange={handleChange} required InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
                </Grid>
              </Grid>

              <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ mt: 4, mb: 2, py: 1.5, borderRadius: '12px', fontWeight: 700, fontSize: '1rem', textTransform: 'none', bgcolor: COLORS.primary, boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)', '&:hover': { bgcolor: '#3311DB', boxShadow: '0 6px 20px 0 rgba(67, 24, 255, 0.23)' } }}>
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Đăng ký ngay'}
              </Button>
              
              <Box sx={{ textAlign: 'center', mt: 1 }}>
                <Typography variant="body2" sx={{ color: COLORS.secondary }}>
                  Đã có tài khoản? <Link to="/login" style={{ textDecoration: 'none', color: COLORS.primary, fontWeight: 600 }}>Đăng nhập</Link>
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
}

export default Register;