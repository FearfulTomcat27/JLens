// 页头组件

import { Button } from "@/components/ui/button";
import { SunIcon, MoonIcon } from "@/components/icons";

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({ isDark, onToggleTheme }: HeaderProps) {
  return (
    <header className='text-center mb-6 relative'>
      <Button
        variant='outline'
        size='sm'
        className='absolute right-0 top-0'
        onClick={onToggleTheme}
        title={isDark ? "切换到浅色主题" : "切换到深色主题"}
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
      </Button>
      <h1 className='text-2xl md:text-3xl font-bold bg-linear-to-r from-primary to-blue-500 bg-clip-text text-transparent mb-1'>JSONL Viewer</h1>
      <p className='text-muted-foreground text-sm'>快速查看和分析 JSONL 格式数据</p>
    </header>
  );
}
