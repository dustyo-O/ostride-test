'use client';

import { Box, Container } from '@mui/material';
import { Header } from '../Header/Header';

export type LayoutProps = {
  children: React.ReactNode;
  user?: { email: string } | null;
  onLogout?: () => void;
};

export const Layout = ({ children, user = null, onLogout }: LayoutProps) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header user={user} onLogout={onLogout} />

      <Container
        component="main"
        maxWidth="lg"
        sx={{
          flex: 1,
          py: 4,
          px: 3,
        }}
      >
        {children}
      </Container>

      <Box
        component="footer"
        sx={{
          py: 2,
          px: 2,
          mt: 'auto',
          backgroundColor: (theme) => theme.palette.grey[200],
          textAlign: 'center',
        }}
      >
        &copy; 2024 TODO App
      </Box>
    </Box>
  );
};

