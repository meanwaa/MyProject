import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Skeleton,
  Avatar,
  Fade,
  Divider
} from '@mui/material';

// Icons
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import DescriptionIcon from '@mui/icons-material/Description';
import PeopleIcon from '@mui/icons-material/People';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CategoryIcon from '@mui/icons-material/Category';
import PriceChangeIcon from '@mui/icons-material/PriceChange';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn'; // Icon Tiền

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  cardBg: '#FFFFFF',
  success: '#05CD99',
  warning: '#FFB547',
  info: '#3399FF',
  error: '#E03137',
  lightPrimary: 'rgba(67, 24, 255, 0.1)',
  lightSuccess: 'rgba(5, 205, 153, 0.1)',
  lightWarning: 'rgba(255, 181, 71, 0.1)',
  lightInfo: 'rgba(51, 153, 255, 0.1)'
};

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    totalContracts: 0,
    activeContracts: 0,
    totalCustomers: 0,
    totalVehicles: 0,
    availableVehicles: 0,
    totalRevenue: 0 // Thêm doanh thu
  });
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      // Gọi 4 API cùng lúc
      const [bookingsRes, customersRes, vehiclesRes, contractsStatsRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/customers'),
        api.get('/vehicles'),
        api.get('/rentalcontracts/statistics') 
      ]);

      const bookings = bookingsRes.data;
      const customers = customersRes.data;
      const vehicles = vehiclesRes.data;
      const contractsStats = contractsStatsRes.data;

      setStats({
        totalBookings: bookings.length,
        pendingBookings: bookings.filter(b => b.bookingStatus === 'Pending').length,
        
        totalContracts: contractsStats.totalContracts, 
        activeContracts: contractsStats.activeContracts,
        totalRevenue: contractsStats.totalRevenue || 0, // Lấy doanh thu nếu có (cần update API backend trả về field này)
        
        totalCustomers: customers.length,
        totalVehicles: vehicles.length,
        availableVehicles: vehicles.filter(v => v.status === 'Available').length
      });
    } catch (err) {
      console.error('Lỗi tải thống kê:', err);
      // Set default để không crash
      setStats(prev => ({ ...prev, totalContracts: 0, activeContracts: 0 }));
    } finally {
        setLoading(false);
    }
  };

  // Component Card Thống kê nhỏ
  const StatCard = ({ title, value, subValue, icon, color, bgColor, link }) => (
    <Card sx={{ 
        height: '100%', 
        borderRadius: '20px', 
        boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)',
        transition: 'transform 0.3s ease',
        '&:hover': { transform: 'translateY(-5px)' }
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" sx={{ color: COLORS.secondary, fontWeight: 500, mb: 0.5 }}>
              {title}
            </Typography>
            {loading ? (
                <Skeleton variant="text" width={60} height={40} />
            ) : (
                <Typography variant="h3" sx={{ color: COLORS.textDark, fontWeight: 700 }}>
                    {value}
                </Typography>
            )}
            
            <Typography variant="body2" sx={{ color: color, fontWeight: 500, mt: 0.5, fontSize: '0.85rem' }}>
               {loading ? <Skeleton width={100} /> : subValue}
            </Typography>
          </Box>
          <Avatar variant="rounded" sx={{ bgcolor: bgColor, color: color, width: 56, height: 56, borderRadius: '16px' }}>
            {icon}
          </Avatar>
        </Box>
        {link && (
            <Button 
                component={Link} to={link} 
                fullWidth 
                sx={{ mt: 2, justifyContent: 'flex-start', color: COLORS.secondary, textTransform: 'none', '&:hover': { color: color } }}
                startIcon={<ArrowForwardIcon fontSize="small"/>}
            >
                Xem chi tiết
            </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ backgroundColor: COLORS.background, minHeight: '100vh', pt: 4, pb: 8 }}>
      <Container maxWidth="lg">
        <Fade in={true} timeout={800}>
          <Box>
            {/* Header */}
            <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: COLORS.primary, mr: 2 }}>
                    <AdminPanelSettingsIcon />
                </Avatar>
                <Box>
                    <Typography variant="body2" sx={{ color: COLORS.secondary, fontWeight: 600 }}>
                        Trang quản trị
                    </Typography>
                    <Typography variant="h4" sx={{ color: COLORS.textDark, fontWeight: 800 }}>
                        Dashboard Tổng quan
                    </Typography>
                </Box>
            </Box>

            {/* 4 Cards Thống kê Chính */}
            <Grid container spacing={3} sx={{ mb: 5 }}>
              <Grid item xs={12} md={6} lg={3}>
                <StatCard 
                  title="Yêu cầu đặt xe" 
                  value={stats.totalBookings}
                  subValue={`${stats.pendingBookings} chờ xử lý`}
                  icon={<BookmarkIcon />} 
                  color={COLORS.primary}
                  bgColor={COLORS.lightPrimary}
                  link="/admin/bookings"
                />
              </Grid>
              <Grid item xs={12} md={6} lg={3}>
                <StatCard 
                  title="Hợp đồng" 
                  value={stats.totalContracts}
                  subValue={`${stats.activeContracts} đang hoạt động`}
                  icon={<DescriptionIcon />} 
                  color={COLORS.success}
                  bgColor={COLORS.lightSuccess}
                  link="/admin/contracts"
                />
              </Grid>
              <Grid item xs={12} md={6} lg={3}>
                <StatCard 
                  title="Khách hàng" 
                  value={stats.totalCustomers}
                  subValue={`Tổng số: ${stats.totalCustomers}`}
                  icon={<PeopleIcon />} 
                  color={COLORS.info}
                  bgColor={COLORS.lightInfo}
                  link="/admin/customers"
                />
              </Grid>
              <Grid item xs={12} md={6} lg={3}>
                <StatCard 
                  title="Kho xe" 
                  value={stats.totalVehicles}
                  subValue={`${stats.availableVehicles} xe sẵn sàng`}
                  icon={<DirectionsCarIcon />} 
                  color={COLORS.warning}
                  bgColor={COLORS.lightWarning}
                  link="/admin/vehicles"
                />
              </Grid>
            </Grid>

            {/* Quản lý danh mục & Tài chính */}
            <Typography variant="h6" sx={{ color: COLORS.textDark, fontWeight: 700, mb: 3 }}>
                Quản lý hệ thống & Tài chính
            </Typography>
            
            <Grid container spacing={3}>
                {/* Cấu hình hệ thống */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <Avatar sx={{ bgcolor: '#F4F7FE', color: COLORS.textDark, mr: 2 }}>
                                    <CategoryIcon />
                                </Avatar>
                                <Typography variant="h6" fontWeight={700} color={COLORS.textDark}>Cấu hình xe</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <Button
                                    component={Link} to="/admin/vehicle-types" variant="outlined" fullWidth startIcon={<DirectionsCarIcon />}
                                    sx={{ justifyContent: 'flex-start', py: 1.5, borderRadius: '12px', color: COLORS.textDark, borderColor: '#E9EDF7', '&:hover': { borderColor: COLORS.primary, bgcolor: '#F4F7FE' } }}
                                >
                                    Quản lý Loại xe
                                </Button>
                                <Button
                                    component={Link} to="/admin/price-lists" variant="outlined" fullWidth startIcon={<PriceChangeIcon />}
                                    sx={{ justifyContent: 'flex-start', py: 1.5, borderRadius: '12px', color: COLORS.textDark, borderColor: '#E9EDF7', '&:hover': { borderColor: COLORS.primary, bgcolor: '#F4F7FE' } }}
                                >
                                    Quản lý Bảng giá
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/*Quản lý Thu Chi */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <Avatar sx={{ bgcolor: '#E9FBF0', color: COLORS.success, mr: 2 }}>
                                    <MonetizationOnIcon />
                                </Avatar>
                                <Typography variant="h6" fontWeight={700} color={COLORS.textDark}>Tài chính</Typography>
                            </Box>
                            
                            <Box sx={{ p: 2, bgcolor: '#FAFCFE', borderRadius: '12px', mb: 2, border: '1px dashed #E9EDF7' }}>
                              <Typography variant="caption" color={COLORS.secondary} sx={{ display: 'block', mb: 0.5 }}>
                                  Doanh thu tạm tính
                              </Typography>
                              {loading ? (
                                  <Skeleton width={120} height={32} />
                              ) : (
                                  <>
                                      <Typography variant="h5" fontWeight={800} color={COLORS.success}>
                                          {stats.totalRevenue ? stats.totalRevenue.toLocaleString('vi-VN') : '0'} đ
                                      </Typography>
                                      {stats.totalRevenue === 0 && (
                                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                              Chưa có giao dịch
                                          </Typography>
                                      )}
                                  </>
                              )}
                          </Box>

                            <Button 
                                component={Link} 
                                to="/admin/payments" 
                                variant="contained" 
                                fullWidth
                                sx={{ 
                                    borderRadius: '12px', bgcolor: COLORS.success, fontWeight: 700, 
                                    boxShadow: '0 4px 14px rgba(5, 205, 153, 0.4)',
                                    '&:hover': { bgcolor: '#04b989' }
                                }}
                            >
                                Quản lý Thu Chi
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Báo cáo */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: '20px', boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)', height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <Avatar sx={{ bgcolor: '#F4F7FE', color: COLORS.textDark, mr: 2 }}>
                                    <AssessmentIcon />
                                </Avatar>
                                <Typography variant="h6" fontWeight={700} color={COLORS.textDark}>Báo cáo</Typography>
                            </Box>
                            <Box sx={{ p: 3, bgcolor: '#F4F7FE', borderRadius: '12px', textAlign: 'center', mb: 2 }}>
                                <Typography variant="body2" color={COLORS.secondary}>
                                    Biểu đồ doanh thu & Hiệu suất kinh doanh.
                                </Typography>
                            </Box>
                            <Button 
                                component={Link} to="/admin/reports" variant="contained" fullWidth
                                sx={{ borderRadius: '12px', bgcolor: COLORS.primary, fontWeight: 700, boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)', '&:hover': { bgcolor: '#3311DB' } }}
                            >
                                Xem Báo Cáo
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default AdminDashboard;