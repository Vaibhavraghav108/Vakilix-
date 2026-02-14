import { Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import useAppStore from '../store/appStore';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useAppStore();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative w-11 h-11 rounded-xl bg-gray-200/80 dark:bg-white/10 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-300/80 dark:hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <motion.div
        initial={false}
        animate={{ rotate: isDark ? 180 : 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <Sun className={`w-5 h-5 absolute transition-opacity ${isDark ? 'opacity-0' : 'opacity-100'}`} />
        <Moon className={`w-5 h-5 absolute transition-opacity ${isDark ? 'opacity-100' : 'opacity-0'}`} />
      </motion.div>
    </button>
  );
}
