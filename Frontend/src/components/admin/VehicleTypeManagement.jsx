import React, { useState, useEffect } from 'react';
import api from '../../services/api';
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
  Fade,
  Avatar,
  InputAdornment,
  Chip,
  Tooltip
} from '@mui/material';

// Icons
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryIcon from '@mui/icons-material/Category';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import DriveEtaIcon from '@mui/icons-material/DriveEta';
import AirlineSeatReclineNormalIcon from '@mui/icons-material/AirlineSeatReclineNormal';
import DescriptionIcon from '@mui/icons-material/Description';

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

function VehicleTypeManagement() {
  // --- GIỮ NGUYÊN LOGIC CODE CỦA BẠN ---
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    capacity: '',
    description: ''
  });

  useEffect(() => {
    loadVehicleTypes();
  }, []);

  const loadVehicleTypes = async () => {
    try {
      const response = await api.get('/vehicletypes');
      setVehicleTypes(response.data);
    } catch (err) {
      console.error('Lỗi tải danh sách loại xe:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAdd = () => {
    setEditMode(false);
    resetForm();
    setOpenDialog(true);
  };

  const handleEdit = (vehicleType) => {
    setEditMode(true);
    setSelectedId(vehicleType.vehicleTypeId);
    setFormData({
      code: vehicleType.code,
      name: vehicleType.name,
      capacity: vehicleType.capacity,
      description: vehicleType.description || ''
    });
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa loại xe này?')) {
      return;
    }
    try {
      await api.delete(`/vehicletypes/${id}`);
      alert('Xóa loại xe thành công');
      loadVehicleTypes();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi xóa loại xe');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/vehicletypes/${selectedId}`, formData);
        alert('Cập nhật loại xe thành công');
      } else {
        await api.post('/vehicletypes', formData);
        alert('Thêm loại xe thành công');
      }
      setOpenDialog(false);
      resetForm();
      loadVehicleTypes();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu loại xe');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      capacity: '',
      description: ''
    });
    setSelectedId(null);
  };

  // --- PHẦN GIAO DIỆN ĐƯỢC NÂNG CẤP ---
  return (
    <Container maxWidth="lg" sx={{ mt: 5, mb: 8 }}>
      <Fade in={true} timeout={800}>
        <Box>
            {/* Header */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                        Quản lý loại xe
                    </Typography>
                    <Typography variant="body1" sx={{ color: COLORS.secondary, mt: 1 }}>
                        Danh mục các loại phương tiện trong hệ thống
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAdd}
                    sx={{
                        bgcolor: COLORS.primary,
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 600,
                        boxShadow: '0 4px 14px 0 rgba(67, 24, 255, 0.39)',
                        '&:hover': { bgcolor: '#3311DB' }
                    }}
                >
                    Thêm loại xe
                </Button>
            </Box>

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
                <TableContainer>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                {['Mã', 'Tên loại xe', 'Sức chứa', 'Mô tả', 'Thao tác'].map((head, index) => (
                                    <TableCell 
                                        key={head}
                                        align={index === 2 || index === 4 ? 'center' : 'left'}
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
                            {vehicleTypes.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <CategoryIcon sx={{ fontSize: 60, color: COLORS.secondary, mb: 2, opacity: 0.5 }} />
                                            <Typography variant="h6" color="text.secondary">
                                                Chưa có loại xe nào
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                vehicleTypes.map((type) => (
                                    <TableRow key={type.vehicleTypeId} hover sx={{ '&:hover': { bgcolor: '#F4F7FE' }, transition: 'background-color 0.2s' }}>
                                        <TableCell>
                                            <Chip 
                                                label={type.code} 
                                                size="small" 
                                                sx={{ 
                                                    fontWeight: 700, 
                                                    bgcolor: '#2B3674', 
                                                    color: '#fff', 
                                                    borderRadius: '6px' 
                                                }} 
                                            />
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: COLORS.textDark }}>{type.name}</TableCell>
                                        <TableCell align="center" sx={{ color: COLORS.secondary }}>{type.capacity} chỗ</TableCell>
                                        <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: COLORS.secondary }}>
                                            {type.description}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Chỉnh sửa">
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleEdit(type)}
                                                    sx={{ color: COLORS.info, mr: 1, bgcolor: 'rgba(51, 153, 255, 0.1)' }}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Xóa">
                                                <IconButton 
                                                    size="small" 
                                                    onClick={() => handleDelete(type.vehicleTypeId)}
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

            {/* Dialog thêm/sửa  */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '24px', boxShadow: '0px 40px 80px rgba(0, 0, 0, 0.1)' } }}>
                <DialogTitle sx={{ borderBottom: `1px solid ${COLORS.borderColor}`, p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CategoryIcon sx={{ color: COLORS.primary, mr: 1.5 }} />
                        <Typography variant="h6" sx={{ fontWeight: 800, color: COLORS.textDark }}>
                            {editMode ? 'Cập nhật loại xe' : 'Thêm loại xe mới'}
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <form onSubmit={handleSubmit}>
                    <DialogContent sx={{ p: 4 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth label="Mã loại xe" name="code" value={formData.code} onChange={handleChange} required placeholder="VD: 4S, 7S"
                                    InputProps={{ startAdornment: <InputAdornment position="start"><ConfirmationNumberIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth label="Tên loại xe" name="name" value={formData.name} onChange={handleChange} required placeholder="VD: Xe 4 chỗ"
                                    InputProps={{ startAdornment: <InputAdornment position="start"><DriveEtaIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth label="Sức chứa (số chỗ)" name="capacity" type="number" value={formData.capacity} onChange={handleChange} inputProps={{ min: 1 }} required
                                    InputProps={{ startAdornment: <InputAdornment position="start"><AirlineSeatReclineNormalIcon sx={{ color: COLORS.secondary }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth label="Mô tả" name="description" value={formData.description} onChange={handleChange} multiline rows={3}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><DescriptionIcon sx={{ color: COLORS.secondary, mt: -2 }}/></InputAdornment> }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 4, pb: 3, pt: 2, borderTop: `1px solid ${COLORS.borderColor}` }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ color: COLORS.secondary, fontWeight: 600, borderRadius: '10px' }}>Hủy</Button>
                        <Button type="submit" variant="contained" sx={{ bgcolor: COLORS.primary, borderRadius: '10px', fontWeight: 700, '&:hover': { bgcolor: '#3311DB' } }}>
                            {editMode ? 'Lưu thay đổi' : 'Thêm mới'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
      </Fade>
    </Container>
  );
}

export default VehicleTypeManagement;