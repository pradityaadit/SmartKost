import { useEffect } from 'react';

export const useAdminShortcut = (onActivate: () => void) => {
  useEffect(() => {
    let isShiftPressed = false;
    let isAPressed = false;
    let shiftATimer: NodeJS.Timeout | null = null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        isShiftPressed = true;
      }
      
      if (e.key === 'A' || e.key === 'a') {
        if (isShiftPressed) {
          isAPressed = true;
          
          // Start 2-second timer
          shiftATimer = setTimeout(() => {
            if (isShiftPressed && isAPressed) {
              onActivate();
            }
          }, 2000);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        isShiftPressed = false;
        if (shiftATimer) {
          clearTimeout(shiftATimer);
          shiftATimer = null;
        }
      }
      
      if (e.key === 'A' || e.key === 'a') {
        isAPressed = false;
        if (shiftATimer) {
          clearTimeout(shiftATimer);
          shiftATimer = null;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (shiftATimer) {
        clearTimeout(shiftATimer);
      }
    };
  }, [onActivate]);
};