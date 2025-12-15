'use client';

import { AppBar, Toolbar, Typography, Box, Chip } from '@mui/material';
import { Button } from '@/shared/ui/Button/Button';

export type HeaderProps = {
  user: { email: string } | null;
  onLogout?: () => void;
};

export const Header = ({ user, onLogout }: HeaderProps) => {
  console.log(onLogout);
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          TODO App
        </Typography>

        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip label={user.email} color="default" variant="outlined" sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }} />
            {onLogout && (
              <Button
                size="small"
                variant="primary"
                onClick={onLogout}
                data-testid="logout-button"
              >
                Logout
              </Button>
            )}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

