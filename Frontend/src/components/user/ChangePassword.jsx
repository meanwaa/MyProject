import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  Container, Paper, TextField, Button, Typography, Box, Alert, Fade, CircularProgress, InputAdornment
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const COLORS = { primary: '#4318FF', textDark: '#1B2559', secondary: '#A3AED0', background: '#F4F7FE' };

function ChangePassword() {
    const navigate = useNavigate();
    const [passwords, setPasswords] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            setError("Mật khẩu xác nhận không khớp.");
            return;
        }
        if (passwords.newPassword.length < 6) {
            setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
            return;
        }

        setLoading(true); setError(''); setMessage('');

        try {
            await api.post('/auth/change-password', {
                oldPassword: passwords.oldPassword,
                newPassword: passwords.newPassword
            });
            setMessage('Đổi mật khẩu thành công!');
            setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Lỗi khi đổi mật khẩu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: COLORS.background }}>
            <Container maxWidth="xs">
                <Fade in={true}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
                        <Typography variant="h5" fontWeight={800} color={COLORS.textDark} align="center" gutterBottom>
                            Đổi mật khẩu
                        </Typography>
                        
                        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth label="Mật khẩu hiện tại" name="oldPassword" type="password"
                                value={passwords.oldPassword} onChange={handleChange} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                            <TextField
                                fullWidth label="Mật khẩu mới" name="newPassword" type="password"
                                value={passwords.newPassword} onChange={handleChange} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                            <TextField
                                fullWidth label="Xác nhận mật khẩu mới" name="confirmPassword" type="password"
                                value={passwords.confirmPassword} onChange={handleChange} required
                                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: COLORS.secondary }} /></InputAdornment> }}
                                sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                            />
                            
                            <Button type="submit" fullWidth variant="contained" disabled={loading} 
                                sx={{ py: 1.5, borderRadius: '12px', bgcolor: COLORS.primary, fontWeight: 700, '&:hover': { bgcolor: '#3311DB' } }}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Lưu thay đổi'}
                            </Button>
                        </form>
                        
                        <Button 
                            fullWidth 
                            startIcon={<ArrowBackIcon />} 
                            onClick={() => navigate(-1)}
                            sx={{ mt: 2, color: COLORS.secondary, textTransform: 'none' }}
                        >
                            Quay lại
                        </Button>
                    </Paper>
                </Fade>
            </Container>
        </Box>
    );
}

export default ChangePassword;