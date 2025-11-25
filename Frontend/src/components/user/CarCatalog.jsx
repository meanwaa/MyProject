import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Container, Grid, Paper, Typography, Box, Card, CardContent, Button,
  Skeleton, Chip, TextField, MenuItem, InputAdornment, Fade, CardMedia, 
  Divider, Alert
} from '@mui/material';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SpeedIcon from '@mui/icons-material/Speed';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF', 
  secondary: '#A3AED0', 
  textDark: '#1B2559', 
  background: '#F4F7FE',
  cardBg: '#FFFFFF', 
  success: '#05CD99', 
  warning: '#FFB547'
};

function CarCatalog() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCapacity, setSelectedCapacity] = useState('all');

  useEffect(() => {
    loadAllVehicles();
  }, []);

  const loadAllVehicles = async () => {
    setLoading(true);
    setError('');
    try {
      // Gọi API mới để lấy tất cả xe
      const response = await api.get('/vehicles/all-available'); 
      console.log('Vehicles loaded:', response.data);
      setVehicles(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách xe:', err);
      setError('Không thể tải danh sách xe. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  // Logic lọc
  const filteredVehicles = vehicles.filter(v => {
    // Tìm kiếm theo biển số, brand, model
    const matchSearch = searchTerm === '' || 
      v.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Lọc theo số chỗ
    const matchCapacity = selectedCapacity === 'all' || 
      v.vehicleType?.capacity === parseInt(selectedCapacity);
    
    return matchSearch && matchCapacity;
  });

  // Component Card Xe
  const VehicleCard = ({ vehicle }) => (
    <Card sx={{ 
      height: '100%', 
      borderRadius: '20px', 
      boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)',
      transition: 'transform 0.3s',
      '&:hover': { transform: 'translateY(-5px)' }
    }}>
      {/* Ảnh Xe */}
      <Box sx={{ 
        height: 200, 
        bgcolor: '#f5f5f5', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        overflow: 'hidden',
        position: 'relative'
      }}>
        {vehicle.imageUrl ? (
          <CardMedia 
            component="img" 
            height="200" 
            image={vehicle.imageUrl} 
            alt={`${vehicle.brand} ${vehicle.model}`} 
            sx={{ objectFit: 'cover' }} 
          />
        ) : (
          <DirectionsCarIcon sx={{ fontSize: 80, color: COLORS.secondary, opacity: 0.3 }} />
        )}
        
        {/* Badge loại xe */}
        <Chip 
          label={vehicle.vehicleType?.name || 'N/A'}
          size="small"
          sx={{ 
            position: 'absolute', 
            top: 10, 
            left: 10,
            bgcolor: 'rgba(67, 24, 255, 0.9)',
            color: 'white',
            fontWeight: 700,
            backdropFilter: 'blur(10px)'
          }}
        />
        
        {/* Badge trạng thái */}
        <Chip 
          icon={<CheckCircleIcon />}
          label="Sẵn sàng"
          size="small"
          sx={{ 
            position: 'absolute', 
            top: 10, 
            right: 10,
            bgcolor: 'rgba(5, 205, 153, 0.9)',
            color: 'white',
            fontWeight: 700
          }}
        />
      </Box>

      <CardContent sx={{ p: 3 }}>
        {/* Tên xe */}
        <Typography variant="h6" fontWeight={700} color={COLORS.textDark} gutterBottom>
          {vehicle.brand} {vehicle.model}
        </Typography>

        {/* Biển số xe */}
        <Box sx={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: 1,
          mb: 2,
          px: 2,
          py: 0.5,
          bgcolor: COLORS.background,
          borderRadius: '8px'
        }}>
          <LocalOfferIcon sx={{ fontSize: 18, color: COLORS.primary }} />
          <Typography variant="body2" fontWeight={700} color={COLORS.primary}>
            {vehicle.licensePlate}
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Thông tin xe */}
        <Grid container spacing={1} sx={{ mb: 2 }}>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#f8f9fa', borderRadius: '8px' }}>
              <Typography variant="caption" color={COLORS.secondary} display="block">
                Số chỗ
              </Typography>
              <Typography variant="body1" fontWeight={700} color={COLORS.textDark}>
                {vehicle.vehicleType?.capacity || 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#f8f9fa', borderRadius: '8px' }}>
              <Typography variant="caption" color={COLORS.secondary} display="block">
                Km đã đi
              </Typography>
              <Typography variant="body1" fontWeight={700} color={COLORS.textDark}>
                {vehicle.currentMileage?.toLocaleString() || '0'}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Giá thuê */}
        <Box sx={{ 
          textAlign: 'center', 
          p: 2, 
          bgcolor: COLORS.background, 
          borderRadius: '12px',
          mb: 2
        }}>
          <Typography variant="caption" color={COLORS.secondary}>
            Giá thuê / ngày
          </Typography>
          <Typography variant="h5" fontWeight={800} color={COLORS.primary}>
            {vehicle.currentPrice?.pricePerDay?.toLocaleString() || 'Liên hệ'} đ
          </Typography>
        </Box>

        {/* Buttons */}
        <Button 
          component={Link} 
          to={`/user/booking?typeId=${vehicle.vehicleTypeId}&vehicleId=${vehicle.vehicleId}`} 
          variant="contained" 
          fullWidth 
          sx={{ 
            borderRadius: '12px', 
            fontWeight: 700, 
            textTransform: 'none',
            bgcolor: COLORS.primary, 
            boxShadow: 'none',
            py: 1.5,
            '&:hover': { bgcolor: '#3311DB' } 
          }}
        >
          Đặt xe này ngay
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ bgcolor: COLORS.background, minHeight: '100vh', pt: 4, pb: 8 }}>
      <Container maxWidth="lg">
        <Fade in={true}>
          <Box>
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 6 }}>
              <Typography variant="h3" fontWeight={800} color={COLORS.textDark}>
                Danh Sách Xe Sẵn Có
              </Typography>
              <Typography variant="body1" color={COLORS.secondary} sx={{ mt: 1 }}>
                Tất cả xe đang có sẵn để cho thuê với thông tin chi tiết
              </Typography>
            </Box>

            {/* Error Alert */}
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
                {error}
              </Alert>
            )}

            {/* Filter Bar */}
            <Paper sx={{ 
              p: 2, 
              mb: 4, 
              borderRadius: '16px', 
              display: 'flex', 
              gap: 2, 
              alignItems: 'center', 
              flexWrap: 'wrap' 
            }}>
              <TextField 
                placeholder="Tìm biển số, hãng xe, model..." 
                variant="outlined" 
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{ 
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action"/>
                    </InputAdornment>
                  ) 
                }}
                sx={{ flexGrow: 1, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
              />
              <TextField 
                select 
                value={selectedCapacity} 
                onChange={(e) => setSelectedCapacity(e.target.value)}
                size="small"
                label="Lọc theo loại xe"
                sx={{ minWidth: 180, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
              >
                <MenuItem value="all">Tất cả loại xe</MenuItem>
                <MenuItem value="4">Xe 4 Chỗ</MenuItem>
                <MenuItem value="8">Xe 8 Chỗ</MenuItem>
                <MenuItem value="16">Xe 16 Chỗ</MenuItem>
                <MenuItem value="30">Xe 30 Chỗ</MenuItem>
                <MenuItem value="45">Xe 45 Chỗ</MenuItem>
              </TextField>
              
              {/* Số kết quả */}
              <Chip 
                label={`${filteredVehicles.length} xe`}
                sx={{ 
                  bgcolor: COLORS.primary, 
                  color: 'white', 
                  fontWeight: 700,
                  height: '40px',
                  fontSize: '0.9rem'
                }}
              />
            </Paper>

            {/* Grid List */}
            <Grid container spacing={3}>
              {loading ? (
                [1, 2, 3, 4, 5, 6].map((n) => (
                  <Grid item xs={12} sm={6} md={4} key={n}>
                    <Skeleton variant="rectangular" height={450} sx={{ borderRadius: '20px' }} />
                  </Grid>
                ))
              ) : (
                filteredVehicles.map((vehicle) => (
                  <Grid item xs={12} sm={6} md={4} key={vehicle.vehicleId}>
                    <VehicleCard vehicle={vehicle} />
                  </Grid>
                ))
              )}
            </Grid>

            {/* Empty State */}
            {!loading && filteredVehicles.length === 0 && (
              <Box textAlign="center" py={10}>
                <DirectionsCarIcon sx={{ fontSize: 80, color: COLORS.secondary, opacity: 0.3, mb: 2 }} />
                <Typography variant="h6" color="textSecondary">
                  Không tìm thấy xe nào phù hợp
                </Typography>
                <Typography variant="body2" color={COLORS.secondary} sx={{ mt: 1 }}>
                  Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác
                </Typography>
                <Button 
                  variant="outlined" 
                  sx={{ mt: 3 }}
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCapacity('all');
                  }}
                >
                  Xóa bộ lọc
                </Button>
              </Box>
            )}
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}
export default CarCatalog;