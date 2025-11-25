import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import AddressSelect from '../common/AddressSelect'; // <-- 1. Import AddressSelect
import {
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Box,
  IconButton,
  InputAdornment,
  Fade,
  Avatar,
  Tooltip
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import BadgeIcon from '@mui/icons-material/Badge';
import BusinessIcon from '@mui/icons-material/Business';
import HomeIcon from '@mui/icons-material/Home';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

// Bảng màu Soft UI
const COLORS = {
  primary: '#4318FF',
  secondary: '#A3AED0',
  textDark: '#1B2559',
  background: '#F4F7FE',
  success: '#05CD99',
  warning: '#FFB547',
  error: '#E03137',
  info: '#3399FF',
  tableHeader: '#FAFCFE',
  borderColor: '#E9EDF7'
};

function CustomerManagement() {
  // --- GIỮ NGUYÊN LOGIC CODE CỦA BẠN ---
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    idNumber: '',
    address: '',
    phone: '',
    email: '',
    organization: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  useEffect(() => {
    if (searchKeyword) {
      handleSearch();
    } else {
      setFilteredCustomers(customers);
    }
  }, [searchKeyword, customers]);

  const loadCustomers = async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data);
      setFilteredCustomers(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách khách hàng:', err);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      setFilteredCustomers(customers);
      return;
    }
    try {
      const response = await api.get(`/customers/search?keyword=${searchKeyword}`);
      setFilteredCustomers(response.data);
    } catch (err) {
      console.error('Lỗi tìm kiếm:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // --- 2. HÀM MỚI ĐỂ XỬ LÝ ĐỊA CHỈ TỪ COMPONENT CON ---
  const handleAddressSelect = (fullAddress) => {
    setFormData(prev => ({
      ...prev,
      address: fullAddress
    }));
  };
  // ----------------------------------------------------

  const handleViewDetails = async (customerId) => {
    try {
      const response = await api.get(`/customers/${customerId}`);
      setSelectedCustomer(response.data);
      setOpenDetailDialog(true);
    } catch (err) {
      alert('Lỗi tải thông tin khách hàng');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', formData);
      alert('Thêm khách hàng thành công');
      setOpenDialog(false);
      resetForm();
      loadCustomers();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm khách hàng');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa khách hàng này?')) {
      return;
    }
    try {
      await api.delete(`/customers/${id}`);
      alert('Xóa khách hàng thành công');
      loadCustomers();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa khách hàng');
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      idNumber: '',
      address: '',
      phone: '',
      email: '',
      organization: ''
    });
  };

  // --- PHẦN GIAO DIỆN ĐƯỢC NÂNG CẤP ---
  return (
    <Container maxWidth="xl" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* Header */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                        Quản lý khách hàng
                    </Typography>
                    <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                        Danh sách thông tin khách hàng và đối tác
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                    sx={{
                        bgcolor: COLORS.primary,
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 600,
                        boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)',
                        '&:hover': { bgcolor: '#3311DB' }
                    }}
                >
                    Thêm khách hàng
                </Button>
            </Box>

            {/* Search box */}
            <Paper 
                elevation={0} 
                sx={{ 
                    p: 2, mb: 3, 
                    borderRadius: '16px', 
                    boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)',
                    border: `1px solid ${COLORS.borderColor}`
                }}
            >
                <TextField
                    fullWidth
                    placeholder="Tìm kiếm theo tên, số điện thoại, email, CMND..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    variant="standard"
                    InputProps={{
                        disableUnderline: true,
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: COLORS.primary, mr: 1, fontSize: 28 }} />
                            </InputAdornment>
                        ),
                        style: { fontSize: '1.1rem', fontWeight: 500, color: COLORS.textDark }
                    }}
                />
            </Paper>

            {/* Table */}
            <Paper 
                elevation={0} 
                sx={{ 
                    width: '100%', 
                    overflow: 'hidden', 
                    borderRadius: '20px',
                    boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${COLORS.borderColor}`
                }}
            >
                <TableContainer sx={{ maxHeight: 650 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                {['Họ và tên', 'Số điện thoại', 'Email', 'CMND/CCCD', 'Tổ chức', 'Thao tác'].map((head, index) => (
                                    <TableCell 
                                        key={head}
                                        align={index === 5 ? 'center' : 'left'}
                                        sx={{ 
                                            bgcolor: COLORS.tableHeader, 
                                            color: COLORS.secondary, 
                                            fontWeight: 700,
                                            borderBottom: `1px solid ${COLORS.borderColor}`,
                                            py: 2
                                        }}
                                    >
                                        {head}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredCustomers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <PersonIcon sx={{ fontSize: 60, color: COLORS.secondary, mb: 2, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.secondary">
                                                {searchKeyword ? 'Không tìm thấy khách hàng phù hợp' : 'Chưa có khách hàng nào'}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredCustomers.map((customer) => (
                                    <TableRow key={customer.customerId} hover sx={{ '&:hover': { bgcolor: '#F4F7FE' }, transition: 'background-color 0.2s' }}>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Avatar 
                                                    sx={{ 
                                                        bgcolor: COLORS.primary, 
                                                        width: 40, height: 40, mr: 2, 
                                                        fontSize: '1rem', fontWeight: 700 
                                                    }}
                                                >
                                                    {customer.fullName ? customer.fullName.charAt(0).toUpperCase() : 'C'}
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={600} color={COLORS.textDark}>
                                                        {customer.fullName}
                                                    </Typography>
                                                    {customer.username && (
                                                        <Typography variant="caption" color={COLORS.secondary}>
                                                            @{customer.username}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ color: COLORS.textDark, fontWeight: 500 }}>{customer.phone}</TableCell>
                                        <TableCell sx={{ color: COLORS.secondary }}>{customer.email}</TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>{customer.idNumber || '-'}</TableCell>
                                        <TableCell>{customer.organization || '-'}</TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Xem chi tiết">
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleViewDetails(customer.customerId)}
                                                    sx={{ color: COLORS.info, mr: 1, bgcolor: 'rgba(51, 153, 255, 0.1)' }}
                                                >
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Xóa khách hàng">
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleDelete(customer.customerId)}
                                                    sx={{ color: COLORS.error, bgcolor: 'rgba(224, 49, 55, 0.1)' }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Dialog thêm khách hàng */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>Thêm khách hàng mới</Typography>
                </DialogTitle>
                <form onSubmit={handleSubmit}>
                    <DialogContent sx={{ p: 4 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth label="Họ và tên" name="fullName" value={formData.fullName} onChange={handleChange} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth label="Số CMND/CCCD" name="idNumber" value={formData.idNumber} onChange={handleChange}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><BadgeIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth label="Số điện thoại" name="phone" value={formData.phone} onChange={handleChange} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                            
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 1, ml: 1 }}>Địa chỉ liên hệ</Typography>
                                <AddressSelect onChange={handleAddressSelect} />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth label="Tổ chức/Đơn vị" name="organization" value={formData.organization} onChange={handleChange}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><BusinessIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: `1px solid ${COLORS.borderColor}` }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ color: COLORS.secondary, fontWeight: 600, borderRadius: '10px' }}>Hủy</Button>
                        <Button type="submit" variant="contained" sx={{ bgcolor: COLORS.primary, borderRadius: '10px', fontWeight: 700, '&:hover': { bgcolor: '#3311DB' } }}>Lưu thông tin</Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Dialog chi tiết khách hàng*/}
            <Dialog open={openDetailDialog} onClose={() => setOpenDetailDialog(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3, display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ bgcolor: COLORS.primary, mr: 2 }}><AccountCircleIcon /></Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>Hồ sơ khách hàng</Typography>
                </DialogTitle>
                <DialogContent sx={{ p: 4 }}>
                    {selectedCustomer && (
                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>Thông tin cá nhân</Typography>
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="caption" color={COLORS.secondary}>Họ và tên</Typography>
                                    <Typography variant="h6" fontWeight={700} color={COLORS.textDark}>{selectedCustomer.fullName}</Typography>
                                </Box>
                                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <BadgeIcon sx={{ color: COLORS.secondary, mr: 1, fontSize: 20 }} />
                                    <Box>
                                        <Typography variant="caption" color={COLORS.secondary}>CMND/CCCD</Typography>
                                        <Typography variant="body1" fontWeight={600}>{selectedCustomer.idNumber || '-'}</Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <BusinessIcon sx={{ color: COLORS.secondary, mr: 1, fontSize: 20 }} />
                                    <Box>
                                        <Typography variant="caption" color={COLORS.secondary}>Tổ chức</Typography>
                                        <Typography variant="body1" fontWeight={600}>{selectedCustomer.organization || '-'}</Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ color: COLORS.secondary, mb: 2, textTransform: 'uppercase', letterSpacing: '1px' }}>Liên hệ & Tài khoản</Typography>
                                <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', borderColor: COLORS.borderColor, mb: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                        <PhoneIcon sx={{ color: COLORS.success, mr: 1.5 }} />
                                        <Typography variant="body1" fontWeight={600}>{selectedCustomer.phone}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <EmailIcon sx={{ color: COLORS.warning, mr: 1.5 }} />
                                        <Typography variant="body1" fontWeight={600}>{selectedCustomer.email}</Typography>
                                    </Box>
                                </Paper>
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="caption" color={COLORS.secondary}>Địa chỉ</Typography>
                                    <Typography variant="body1" fontWeight={500} color={COLORS.textDark}>{selectedCustomer.address || '-'}</Typography>
                                </Box>
                                {selectedCustomer.username && (
                                     <Box sx={{ p: 1.5, bgcolor: '#F8F9FA', borderRadius: '12px', display: 'inline-flex', alignItems: 'center' }}>
                                        <Typography variant="caption" color={COLORS.secondary} sx={{ mr: 1 }}>Username:</Typography>
                                        <Typography variant="body2" fontWeight={700} color={COLORS.primary}>@{selectedCustomer.username}</Typography>
                                     </Box>
                                )}
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: `1px solid ${COLORS.borderColor}` }}>
                    <Button onClick={() => setOpenDetailDialog(false)} variant="contained" sx={{ bgcolor: COLORS.background, color: COLORS.textDark, fontWeight: 600, boxShadow: 'none', borderRadius: '10px', '&:hover': { bgcolor: COLORS.borderColor } }}>Đóng</Button>
                </DialogActions>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default CustomerManagement;