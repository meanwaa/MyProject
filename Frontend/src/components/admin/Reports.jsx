import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Container, Grid, Paper, Typography, Box, Card, CardContent, Fade,Button,
  CircularProgress, MenuItem, TextField, Divider, Avatar
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Icons
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

// Đăng ký các thành phần biểu đồ
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  success: '#05CD99',
  warning: '#FFB547',
  info: '#3399FF',
  error: '#E03137'
};

function Reports() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [revenueData, setRevenueData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [topCars, setTopCars] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadAllData();
  }, [year]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, revenueRes, statusRes, topCarsRes] = await Promise.all([
        api.get('/reports/dashboard-stats'),
        api.get(`/reports/revenue-chart?year=${year}`),
        api.get('/reports/status-chart'),
        api.get('/reports/top-cars')
      ]);

      setStats(statsRes.data);
      setRevenueData(revenueRes.data);
      setStatusData(statusRes.data);
      setTopCars(topCarsRes.data);
    } catch (err) {
      console.error("Lỗi tải báo cáo:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- CẤU HÌNH BIỂU ĐỒ ---
  
  // ✅ 1. Biểu đồ Doanh thu (Bar Chart) - SỬA ĐÂY
  const barChartData = {
    labels: ['Th 1', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'Th 8', 'Th 9', 'Th 10', 'Th 11', 'Th 12'],
    datasets: [
      {
        label: 'Doanh thu (VND)',
        data: revenueData,
        backgroundColor: COLORS.primary,
        borderRadius: 8,
        barThickness: 20,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false, // ✅ THÊM DÒNG NÀY
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { borderDash: [2, 2] } },
      x: { grid: { display: false } }
    }
  };

  // ✅ 2. Biểu đồ Trạng thái (Doughnut Chart) - SỬA ĐÂY
  const doughnutData = {
    labels: statusData.map(d => d.status),
    datasets: [
      {
        data: statusData.map(d => d.count),
        backgroundColor: [COLORS.warning, COLORS.success, COLORS.error, COLORS.info],
        borderColor: '#fff',
        borderWidth: 2,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false, // ✅ THÊM DÒNG NÀY
    plugins: {
      legend: { 
        position: 'bottom', // ✅ ĐỔI SANG BOTTOM ĐỂ TRÁNH BỊ CHÈN
        labels: {
          padding: 15,
          font: { size: 12 }
        }
      }
    }
  };

  // Component Card nhỏ
  const StatCard = ({ title, value, icon, color }) => (
    <Card sx={{ borderRadius: '20px', boxShadow: '0 18px 40px rgba(112, 144, 176, 0.12)', height: '100%' }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
            <Avatar variant="rounded" sx={{ bgcolor: `${color}20`, color: color, width: 56, height: 56, mr: 2, borderRadius: '14px' }}>
                {icon}
            </Avatar>
            <Box>
                <Typography variant="body2" color="textSecondary" fontWeight={500}>{title}</Typography>
                <Typography variant="h5" color="textPrimary" fontWeight={700}>{value}</Typography>
            </Box>
        </CardContent>
    </Card>
  );

  if (loading && !stats.totalRevenue) {
      return <Box sx={{ display: 'flex', height: '80vh', justifyContent: 'center', alignItems: 'center' }}><CircularProgress /></Box>;
  }
  const handleExportPdf = async () => {
    try {
        // Ví dụ: Xuất báo cáo cho năm đang chọn (từ 1/1 đến 31/12)
        const startDate = `${year}-01-01`;
        const endDate = `${year}-12-31`;

        // Gọi API với responseType là 'blob' (quan trọng để tải file)
        const response = await api.get('/reports/revenue-pdf', {
            params: { from: startDate, to: endDate },
            responseType: 'blob' 
        });

        // Tạo link ảo để tải file
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `BaoCaoDoanhThu_${year}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (err) {
        alert("Lỗi khi xuất file PDF");
    }
};

  return (
    <Box sx={{ bgcolor: COLORS.background, minHeight: '100vh', pt: 3, pb: 8 }}>
      <Container maxWidth="xl">
        <Fade in={true}>
          <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" fontWeight={800} color={COLORS.textDark}>Báo cáo thống kê</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                {/* NÚT XUẤT PDF */}
                <Button 
                    variant="contained" 
                    startIcon={<FileDownloadIcon />}
                    onClick={handleExportPdf}
                    sx={{ bgcolor: COLORS.success, fontWeight: 700, '&:hover': { bgcolor: '#04b989' } }}
                >
                    Xuất Báo Cáo PDF
                </Button>

                <TextField
                    select
                    label="Năm tài chính"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    size="small"
                    sx={{ width: 150, bgcolor: 'white', borderRadius: '8px' }}
                >
                    <MenuItem value={2024}>2024</MenuItem>
                    <MenuItem value={2025}>2025</MenuItem>
                    <MenuItem value={2026}>2026</MenuItem>
                </TextField>
            </Box>
                
            </Box>

            {/* 4 Cards Tổng quan */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={3}>
                    <StatCard title="Tổng doanh thu" value={`${stats.totalRevenue?.toLocaleString() || 0} đ`} icon={<MonetizationOnIcon />} color={COLORS.success} />
                </Grid>
                <Grid item xs={12} md={3}>
                    <StatCard title="Doanh thu tháng này" value={`${stats.monthRevenue?.toLocaleString() || 0} đ`} icon={<TrendingUpIcon />} color={COLORS.primary} />
                </Grid>
                <Grid item xs={12} md={3}>
                    <StatCard title="Tổng đơn đặt xe" value={stats.totalBookings || 0} icon={<ReceiptLongIcon />} color={COLORS.warning} />
                </Grid>
                <Grid item xs={12} md={3}>
                    <StatCard title="Xe đang cho thuê" value={stats.activeCars || 0} icon={<DirectionsCarIcon />} color={COLORS.info} />
                </Grid>
            </Grid>

            {/* Biểu đồ & Top xe */}
            <Grid container spacing={3}>
                {/* Cột trái: Biểu đồ doanh thu */}
                <Grid item xs={12} lg={8}>
                    <Paper sx={{ p: 3, borderRadius: '20px', boxShadow: '0 18px 40px rgba(112, 144, 176, 0.12)', height: '100%' }}>
                        <Typography variant="h6" fontWeight={700} color={COLORS.textDark} mb={3}>
                            Biểu đồ doanh thu năm {year}
                        </Typography>
                        <Box sx={{ height: 350, position: 'relative' }}>
                            <Bar data={barChartData} options={barChartOptions} />
                        </Box>
                    </Paper>
                </Grid>

                {/* Cột phải: Biểu đồ tròn & Top xe */}
                <Grid item xs={12} lg={4}>
                    <Grid container spacing={3} direction="column">
                        {/* Biểu đồ tròn */}
                        <Grid item>
                            <Paper sx={{ p: 3, borderRadius: '20px', boxShadow: '0 18px 40px rgba(112, 144, 176, 0.12)' }}>
                                <Typography variant="h6" fontWeight={700} color={COLORS.textDark} mb={2}>
                                    Tỷ lệ đơn đặt xe
                                </Typography>
                                <Box sx={{ height: 280, position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    <Doughnut data={doughnutData} options={doughnutOptions} />
                                </Box>
                            </Paper>
                        </Grid>

                        {/* Top xe */}
                        <Grid item>
                            <Paper sx={{ p: 3, borderRadius: '20px', boxShadow: '0 18px 40px rgba(112, 144, 176, 0.12)' }}>
                                <Typography variant="h6" fontWeight={700} color={COLORS.textDark} mb={2}>
                                    Top 5 xe đắt khách
                                </Typography>
                                {topCars.length === 0 ? (
                                    <Typography variant="body2" color="textSecondary" align="center" sx={{ py: 3 }}>
                                        Chưa có dữ liệu
                                    </Typography>
                                ) : (
                                    topCars.map((car, index) => (
                                        <Box key={index} sx={{ mb: 2 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {index + 1}. {car.car}
                                                </Typography>
                                                <Typography variant="body2" color={COLORS.primary} fontWeight={700}>
                                                    {car.count} chuyến
                                                </Typography>
                                            </Box>
                                            {index < topCars.length - 1 && <Divider sx={{ mt: 1 }} />}
                                        </Box>
                                    ))
                                )}
                            </Paper>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>

          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default Reports;