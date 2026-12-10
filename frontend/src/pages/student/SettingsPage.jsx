import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, LogOut } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useUiStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';

export const SettingsPage = () => {
  const navigate = useNavigate();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    } finally {
      clearAuth();
      navigate('/login', { replace: true });
    }
  };

  return (
    <PageWrapper title="Settings" subtitle="Configure your PathPilot workspace preferences and active session.">
      <div className="max-w-2xl space-y-6">
        <Card title="Appearance">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Workspace Theme</p>
              <p className="text-xs text-[var(--text-muted)]">Choose between PathPilot Light (default) and Dark mode.</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={theme === 'light' ? 'primary' : 'secondary'}
                size="sm"
                icon={Sun}
                onClick={() => setTheme('light')}
              >
                Light
              </Button>
              <Button
                variant={theme === 'dark' ? 'primary' : 'secondary'}
                size="sm"
                icon={Moon}
                onClick={() => setTheme('dark')}
              >
                Dark
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Session & Security">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">{user?.email}</p>
              <p className="text-xs text-[var(--text-muted)]">Refresh tokens are protected via httpOnly cookies.</p>
            </div>
            <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default SettingsPage;
