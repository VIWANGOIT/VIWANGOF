import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Clock, AlertTriangle } from 'lucide-react';

interface ExamHeaderPrivacyProps {
  secondsLeft: number;
  danger: boolean;
  title: string;
  studentId: string;
}

export const ExamHeaderPrivacy = ({ 
  secondsLeft, 
  danger, 
  title, 
  studentId 
}: ExamHeaderPrivacyProps) => {
  const [showPersonalData, setShowPersonalData] = useState(false);

  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground border-b border-primary/20 shadow-md">
      <div className="container h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          <div className="font-extrabold truncate text-base md:text-xl text-white">{title}</div>
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 flex-shrink-0"
            onClick={() => setShowPersonalData(!showPersonalData)}
            title={showPersonalData ? "Hide personal data" : "Show personal data"}
          >
            {showPersonalData ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </Button>
        </div>

        {showPersonalData && (
          <div className="text-xs text-white/80 px-2 hidden sm:block">
            ID: {studentId}
          </div>
        )}

        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-lg ${
          danger 
            ? 'bg-destructive text-white animate-pulse' 
            : 'bg-white/20 text-white'
        }`}>
          {danger ? (
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
          ) : (
            <Clock className="h-5 w-5 flex-shrink-0" />
          )}
          <span className="hidden sm:inline">{formatTime(secondsLeft)}</span>
          <span className="sm:hidden text-sm">{Math.floor(secondsLeft / 60)}m</span>
        </div>
      </div>
    </header>
  );
};
