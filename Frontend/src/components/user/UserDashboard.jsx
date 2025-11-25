import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Container, Grid, Paper, Typography, Box, Card, CardContent, Button,
  Skeleton, Avatar, Fade, Chip, Divider, Alert, AlertTitle
} from '@mui/material';

// Icons
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import DescriptionIcon from '@mui/icons-material/Description';
import PeopleIcon from '@mui/icons-material/People';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LockResetIcon from '@mui/icons-material/LockReset'; // Icon đổi mật khẩu
import WarningIcon from '@mui/icons-material/Warning';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF', secondary: '#A3AED0', textDark: '#1B2559', background: '#F4F7FE',
  cardBg: '#FFFFFF', success: '#05CD99', warning: '#FFB547', error: '#E03137',
  lightPrimary: 'rgba(67, 24, 255, 0.1)', lightSuccess: 'rgba(5, 205, 153, 0.1)', lightWarning: 'rgba(255, 181, 71, 0.1)'
};

function UserDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ bookingsCount: 0, contractsCount: 0, pendingBookings: 0 });
  const [priceList, setPriceList] = useState([]);
  
  // State kiểm tra hồ sơ
  const [isProfileComplete, setIsProfileComplete] = useState(true);
  const [missingFields, setMissingFields] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([loadStats(), loadPriceList(), checkProfile()]);
      setTimeout(() => setLoading(false), 600);
    };
    fetchData();
  }, []);

  // --- 1. API lấy thống kê ---
  const loadStats = async () => {
    try {
      const bookingsRes = await api.get('/bookings/my-bookings'); // API mới
      const contractsRes = await api.get('/rentalcontracts/my-contracts'); // (Nếu chưa có API này thì dùng API cũ)
      
      // Fallback nếu API chưa có
      const bookings = bookingsRes.data || [];
      const contracts = contractsRes.data || [];

      setStats({
        bookingsCount: bookings.length,
        contractsCount: contracts.length,
        pendingBookings: bookings.filter(b => b.bookingStatus === 'Pending').length
      });
    } catch (err) {
      console.error('Lỗi tải thống kê:', err);
    }
  };

  // --- 2. API lấy bảng giá ---
  const loadPriceList = async () => {
    try {
      const response = await api.get('/pricelists/current');
      setPriceList(response.data);
    } catch (err) {
      console.error('Lỗi tải bảng giá:', err);
    }
  };

  // --- 3. LOGIC KIỂM TRA HỒ SƠ ---
  const checkProfile = async () => {
      try {
          const res = await api.get('/Customers/my-profile');
          const profile = res.data;
          const missing = [];

          if (!profile.phone) missing.push("Số điện thoại");
          if (!profile.idNumber) missing.push("CMND/CCCD");
          if (!profile.address) missing.push("Địa chỉ");

          if (missing.length > 0) {
              setIsProfileComplete(false);
              setMissingFields(missing);
          }
      } catch (err) {
          console.error("Lỗi kiểm tra hồ sơ:", err);
      }
  };

  // Component Card Thống kê
  const StatCard = ({ title, value, icon, color, bgColor, link, loading }) => (
    <Card sx={{ height: '100%', borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', transition: 'transform 0.3s ease', '&:hover': { transform: 'translateY(-5px)' } }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" sx={{ color: COLORS.secondary, fontWeight: 500, mb: 0.5 }}>{title}</Typography>
            {loading ? <Skeleton variant="text" width={60} height={40} /> : <Typography variant="h3" sx={{ color: COLORS.textDark, fontWeight: 700 }}>{value}</Typography>}
            <Button component={Link} to={link} size="small" sx={{ mt: 1, p: 0, color: color, textTransform: 'none', '&:hover': { bg: 'transparent', textDecoration: 'underline' } }} endIcon={<ArrowForwardIcon fontSize="small"/>}>Xem chi tiết</Button>
          </Box>
          <Avatar variant="rounded" sx={{ bgcolor: bgColor, color: color, width: 56, height: 56, borderRadius: '16px' }}>{icon}</Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ backgroundColor: COLORS.background, minHeight: '100vh', pt: 4, pb: 8 }}>
      <Container maxWidth="lg">
        <Fade in={true} timeout={800}>
          <Box>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="body2" sx={{ color: COLORS.secondary, fontWeight: 600 }}>Trang chủ</Typography>
              <Typography variant="h4" sx={{ color: COLORS.textDark, fontWeight: 800, mt: 1 }}>Tổng quan tài khoản</Typography>
            </Box>

            {/* --- THÔNG BÁO HỒ SƠ CHƯA ĐỦ --- */}
            {!isProfileComplete && !loading && (
                <Fade in={true}>
                    <Alert 
                        severity="warning" 
                        icon={<WarningIcon fontSize="inherit" />}
                        action={
                            <Button component={Link} to="/user/profile" color="inherit" size="small" sx={{ fontWeight: 700 }}>
                                CẬP NHẬT NGAY
                            </Button>
                        }
                        sx={{ mb: 4, borderRadius: '16px', bgcolor: '#FFF8E1', color: '#F57F17', border: '1px dashed #FBC02D' }}
                    >
                        <AlertTitle sx={{ fontWeight: 700 }}>Hồ sơ của bạn chưa đầy đủ!</AlertTitle>
                        Vui lòng cập nhật thông tin: <strong>{missingFields.join(", ")}</strong> để quá trình thuê xe diễn ra thuận lợi hơn.
                    </Alert>
                </Fade>
            )}

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 5 }}>
              <Grid item xs={12} md={4}><StatCard title="Đang chờ xử lý" value={stats.pendingBookings} icon={<BookmarkIcon />} color={COLORS.primary} bgColor={COLORS.lightPrimary} link="/user/my-bookings" loading={loading} /></Grid>
              <Grid item xs={12} md={4}><StatCard title="Hợp đồng của tôi" value={stats.contractsCount} icon={<DescriptionIcon />} color={COLORS.success} bgColor={COLORS.lightSuccess} link="/user/my-contracts" loading={loading} /></Grid>
              <Grid item xs={12} md={4}><StatCard title="Lịch sử đặt xe" value={stats.bookingsCount} icon={<DirectionsCarIcon />} color={COLORS.warning} bgColor={COLORS.lightWarning} link="/user/my-bookings" loading={loading} /></Grid>
            </Grid>

            {/* Quick Actions Bar */}
            <Paper sx={{ p: 3, mb: 6, borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)' }}>
                <Typography variant="h6" sx={{ color: COLORS.textDark, fontWeight: 700, mb: 3 }}>Thao tác nhanh</Typography>
                <Grid container spacing={2}>
                    {[
                        { label: 'Đặt xe ngay', icon: <AddCircleOutlineIcon />, link: '/user/booking', color: COLORS.primary, variant: 'contained' },
                        { label: 'Lịch sử đặt', icon: <ListAltIcon />, link: '/user/my-bookings', color: COLORS.textDark, variant: 'outlined' },
                        { label: 'Hợp đồng', icon: <AssignmentIcon />, link: '/user/my-contracts', color: COLORS.textDark, variant: 'outlined' },
                        { label: 'Hồ sơ cá nhân', icon: <AccountCircleIcon />, link: '/user/profile', color: COLORS.textDark, variant: 'outlined' },
                        
                        // --- NÚT ĐỔI MẬT KHẨU MỚI ---
                        { label: 'Đổi mật khẩu', icon: <LockResetIcon />, link: '/user/change-password', color: COLORS.error, variant: 'outlined' },
                    ].map((item, index) => (
                        <Grid item xs={6} md={2.4} key={index}> {/* Chia 5 cột đều nhau */}
                            <Button component={Link} to={item.link} variant={item.variant} fullWidth startIcon={item.icon}
                                sx={{
                                    py: 1.5, borderRadius: '12px', fontWeight: 600, textTransform: 'none',
                                    boxShadow: item.variant === 'contained' ? '0 4px 14px 0 rgba(67, 24, 255, 0.39)' : 'none',
                                    bgcolor: item.variant === 'contained' ? COLORS.primary : 'transparent',
                                    color: item.variant === 'contained' ? '#fff' : (item.color === COLORS.error ? COLORS.error : COLORS.textDark),
                                    borderColor: item.variant === 'outlined' ? (item.color === COLORS.error ? 'rgba(224, 49, 55, 0.3)' : 'rgba(0,0,0,0.1)') : 'transparent',
                                    '&:hover': {
                                        bgcolor: item.variant === 'contained' ? '#3311DB' : (item.color === COLORS.error ? '#FFF5F5' : '#F4F7FE'),
                                        borderColor: item.variant === 'outlined' ? item.color : 'transparent'
                                    }
                                }}
                            >
                                {item.label}
                            </Button>
                        </Grid>
                    ))}
                </Grid>
            </Paper>

            {/* Price List Section */}
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
              <LocalOfferIcon sx={{ mr: 1, color: COLORS.primary }} />
              <Typography variant="h5" sx={{ color: COLORS.textDark, fontWeight: 800 }}>Bảng giá nổi bật</Typography>
            </Box>
            
            <Grid container spacing={3}>
              {loading ? [1, 2, 3].map((item) => (<Grid item xs={12} sm={6} md={4} key={item}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: '20px' }} /></Grid>)) : 
                priceList.map((item) => (
                  <Grid item xs={12} sm={6} md={4} key={item.priceListId}>
                    <Card sx={{ borderRadius: '20px', height: '100%', boxShadow: 'none', border: '1px solid transparent', bgcolor: '#fff', transition: 'all 0.3s', '&:hover': { boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', transform: 'translateY(-5px)', borderColor: COLORS.primary } }}>
                      <CardContent sx={{ textAlign: 'center', p: 4 }}>
                        <Box sx={{ width: 70, height: 70, borderRadius: '50%', bgcolor: COLORS.background, margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: COLORS.primary }}><DirectionsCarIcon fontSize="large" /></Box>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: COLORS.textDark }}>{item.vehicleTypeName}</Typography>
                        <Chip label={`${item.vehicleCapacity} Chỗ`} size="small" sx={{ mb: 3, bgcolor: COLORS.background, color: COLORS.secondary, fontWeight: 600 }} />
                        <Divider sx={{ mb: 3 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', mb: 3 }}>
                          <Typography variant="h4" sx={{ color: COLORS.primary, fontWeight: 800 }}>{item.pricePerDay.toLocaleString('vi-VN')}</Typography>
                          <Typography variant="body2" sx={{ color: COLORS.secondary, ml: 0.5, fontWeight: 500 }}>đ/ngày</Typography>
                        </Box>
                        <Button component={Link} to={`/user/booking?typeId=${item.vehicleTypeId}`} variant="contained" fullWidth sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 700, bgcolor: COLORS.primary, boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)', '&:hover': { bgcolor: '#3311DB' } }}>Chọn xe này</Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              }
            </Grid>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default UserDashboard;