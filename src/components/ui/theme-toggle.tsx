'use client';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useThemeContext } from '@/components/ThemeProvider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export type ThemeSwitcherProps = {
  value?: 'light' | 'dark' | 'system' | 'light-matt';
  onChange?: (theme: 'light' | 'dark' | 'system' | 'light-matt') => void;
  defaultValue?: 'light' | 'dark' | 'system' | 'light-matt';
  className?: string;
};

export const ThemeSwitcher = ({
  value,
  onChange,
  defaultValue = 'system',
  className,
}: ThemeSwitcherProps) => {
  const { theme, setTheme } = useThemeContext();
  const [mounted, setMounted] = useState(false);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system' | 'light-matt') => {
    setTheme(newTheme);
    onChange?.(newTheme);
  };

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Select value={theme} onValueChange={handleThemeChange}>
        <SelectTrigger className="w-36 bg-background border-border">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-popover border-border z-50">
          <SelectItem value="system">System</SelectItem>
          <SelectItem value="light">Light</SelectItem>
          <SelectItem value="dark">Dark</SelectItem>
          <SelectItem value="light-matt">Light Matt</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

// Keep backward compatibility
export const ThemeToggle = ThemeSwitcher;
