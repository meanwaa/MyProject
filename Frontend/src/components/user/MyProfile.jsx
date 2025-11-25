import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  Avatar,
  Fade,
  InputAdornment,
  CircularProgress,
  Divider,
  Badge,
  IconButton
} from '@mui/material';

// Icons
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import HomeIcon from '@mui/icons-material/Home';
import BusinessIcon from '@mui/icons-material/Business';
import SaveIcon from '@mui/icons-material/Save';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  paperBg: '#FFFFFF',
  inputBg: '#F4F7FE'
};

function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    idNumber: '',
    address: '',
    phone: '',
    email: '',
    organization: ''
  });
  const [avatarUrl, setAvatarUrl] = useState(null); // State lưu URL ảnh đại diện
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false); // State loading khi upload ảnh
  const API_BASE_URL = 'https://localhost:7258';

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await api.get('/Customers/my-profile');
      const data = response.data;
      setProfile(data);
      setFormData({
        fullName: data.fullName || '',
        idNumber: data.idNumber || '',
        address: data.address || '',
        phone: data.phone || '',
        email: data.email || '',
        organization: data.organization || ''
      });
      
      // Xử lý đường dẫn ảnh để hiển thị đúng
      if (data.avatarUrl) {
          // Nếu là đường dẫn đầy đủ (http...) thì dùng luôn
          if (data.avatarUrl.startsWith('http')) {
              setAvatarUrl(data.avatarUrl);
          } else {
              // Nếu là đường dẫn tương đối (/uploads/...), nối thêm base URL của API
              // Lấy URL gốc từ cấu hình axios (bỏ phần /api ở cuối nếu có)
            const baseURL = api.defaults.baseURL.replace('/api', ''); // Lấy host gốc
            setAvatarUrl(data.avatarUrl.startsWith('http') ? data.avatarUrl : `${baseURL}${data.avatarUrl}`);
          }
      }
    } catch (err) {
      setError('Lỗi tải thông tin hồ sơ');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // --- HÀM XỬ LÝ UPLOAD ẢNH ---
  const handleAvatarChange = async (event) => {
      const file = event.target.files[0];
      if (!file) return;

      // Validate sơ bộ
      if (!file.type.startsWith('image/')) {
          setError("Vui lòng chọn file ảnh.");
          return;
      }
      if (file.size > 5 * 1024 * 1024) {
          setError("Dung lượng ảnh quá lớn (tối đa 5MB).");
          return;
      }

      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      setUploading(true);
      setError('');
      setSuccess('');

      try {
          const response = await api.post('/customers/upload-avatar', formDataUpload, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          const newUrl = response.data.avatarUrl.startsWith('http') 
              ? response.data.avatarUrl 
              : `${API_BASE_URL}${response.data.avatarUrl}`;
          setAvatarUrl(`${newUrl}?t=${new Date().getTime()}`);
          setSuccess("Cập nhật ảnh đại diện thành công!");
      } catch (err) {
          console.error(err);
          setError(err.response?.data?.message || "Lỗi khi upload ảnh.");
      } finally {
          setUploading(false);
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await api.put(`/customers/${profile.customerId}`, formData);
      setSuccess('Cập nhật thông tin thành công');
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  if (!profile) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress sx={{ color: COLORS.primary }} />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* Header Section */}
            <Box sx={{ mb: 4, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                    Hồ sơ cá nhân
                </Typography>
                <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                    Quản lý thông tin tài khoản và liên hệ của bạn
                </Typography>
            </Box>

            <Paper 
                elevation={0} 
                sx={{ 
                    p: { xs: 3, md: 5 }, 
                    borderRadius: '24px',
                    boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)',
                    border: '1px solid rgba(0,0,0,0.02)',
                    position: 'relative',
                    overflow: 'visible'
                }}
            >
                {/* --- Avatar Section --- */}
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 5, mt: -2 }}>
                    <Box sx={{ position: 'relative' }}>
                        <Badge
                            overlap="circular"
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            badgeContent={
                                <IconButton 
                                    color="primary" 
                                    aria-label="upload picture" 
                                    component="label"
                                    disabled={uploading}
                                    sx={{ 
                                        bgcolor: 'white', 
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.15)', 
                                        '&:hover': { bgcolor: '#f5f5f5' },
                                        width: 40, height: 40
                                    }}
                                >
                                    <input hidden accept="image/*" type="file" onChange={handleAvatarChange} />
                                    {uploading ? <CircularProgress size={20} /> : <PhotoCameraIcon fontSize="small" />}
                                </IconButton>
                            }
                        >
                            <Avatar 
                                src={avatarUrl}
                                alt={formData.fullName}
                                sx={{ 
                                    width: 120, height: 120, 
                                    bgcolor: COLORS.primary, 
                                    fontSize: '3rem', fontWeight: 700,
                                    boxShadow: '0 10px 25px rgba(67, 24, 255, 0.3)',
                                    border: '4px solid white'
                                }}
                            >
                                {/* Fallback nếu không có ảnh: Chữ cái đầu */}
                                {!avatarUrl && (formData.fullName ? formData.fullName.charAt(0).toUpperCase() : <PersonIcon sx={{ fontSize: 60 }} />)}
                            </Avatar>
                        </Badge>
                    </Box>
                    
                    <Typography variant="h5" sx={{ mt: 2, fontWeight: 700, color: COLORS.textDark }}>
                        {formData.fullName || 'Người dùng'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: COLORS.secondary }}>
                        {formData.organization || 'Khách hàng thân thiết'}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 4, borderColor: '#E9EDF7' }} />

                {/* Alerts */}
                {error && (
                    <Fade in={!!error}>
                        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{error}</Alert>
                    </Fade>
                )}

                {success && (
                    <Fade in={!!success}>
                        <Alert severity="success" sx={{ mb: 3, borderRadius: '12px' }}>{success}</Alert>
                    </Fade>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                    <Grid container spacing={4}>
                        <Grid item xs={12}>
                             <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>
                                Thông tin cơ bản
                            </Typography>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Họ và tên" name="fullName"
                                value={formData.fullName} onChange={handleChange} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Số CMND/CCCD" name="idNumber"
                                value={formData.idNumber} onChange={handleChange}
                                InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                             <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, mt: 1, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>
                                Thông tin liên hệ
                            </Typography>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Số điện thoại" name="phone"
                                value={formData.phone} onChange={handleChange} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Email" name="email" type="email"
                                value={formData.email} onChange={handleChange} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth label="Địa chỉ" name="address"
                                value={formData.address} onChange={handleChange} multiline rows={2}
                                InputProps={{ startAdornment: <InputAdornment position="start"><HomeIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth label="Tổ chức/Đơn vị" name="organization"
                                value={formData.organization} onChange={handleChange}
                                InputProps={{ startAdornment: <InputAdornment position="start"><BusinessIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                        </Grid>

                        <Grid item xs={12} sx={{ mt: 2 }}>
                            <Button
                                type="submit" variant="contained" size="large" fullWidth disabled={loading} startIcon={<SaveIcon />}
                                sx={{
                                    py: 1.5, borderRadius: '12px', fontWeight: 700, fontSize: '1rem',
                                    bgcolor: COLORS.primary, boxShadow: '0 10px 20px rgba(67, 24, 255, 0.2)',
                                    textTransform: 'none', '&:hover': { bgcolor: '#3311DB' }
                                }}
                            >
                                {loading ? 'Đang lưu thay đổi...' : 'Lưu thay đổi'}
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>
        </Box>
      </Fade>
    </Container>
  );
}

export default MyProfile;