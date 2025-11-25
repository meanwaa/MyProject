import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { Container, Paper, TextField, Button, Typography, Box, Alert, Fade, CircularProgress, InputAdornment } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';

const COLORS = { primary: '#4318FF', textDark: '#1B2559', secondary: '#A3AED0', background: '#F4F7FE' };

function ResetPassword() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Lấy email và token từ URL
    const searchParams = new URLSearchParams(location.search);
    const email = searchParams.get('email');
    const token = searchParams.get('token');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) { setError("Mật khẩu xác nhận không khớp."); return; }
        
        setLoading(true); setError('');
        try {
            await api.post('/auth/reset-password', { email, token, newPassword });
            setMessage('Đặt lại mật khẩu thành công! Đang chuyển hướng...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Liên kết không hợp lệ hoặc đã hết hạn.');
        } finally {
            setLoading(false);
        }
    };

    if (!email || !token) return <Alert severity="error">Liên kết không hợp lệ.</Alert>;

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: COLORS.background }}>
            <Container maxWidth="xs">
                <Fade in={true}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', textAlign: 'center' }}>
                        <Typography variant="h5" fontWeight={800} color={COLORS.textDark} gutterBottom>Đặt lại mật khẩu</Typography>
                        <Typography variant="body2" color={COLORS.secondary} mb={3}>Nhập mật khẩu mới cho tài khoản {email}</Typography>

                        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth label="Mật khẩu mới" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                            <TextField
                                fullWidth label="Xác nhận mật khẩu" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                            <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ py: 1.5, borderRadius: '12px', bgcolor: COLORS.primary, fontWeight: 700 }}>
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Xác nhận'}
                            </Button>
                        </form>
                    </Paper>
                </Fade>
            </Container>
        </Box>
    );
}

export default ResetPassword;