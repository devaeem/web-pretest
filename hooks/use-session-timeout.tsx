"use client";

import { useEffect, useRef, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";

interface UseSessionTimeoutOptions {
  timeoutMinutes?: number;
  warningMinutes?: number;
  onWarning?: () => void;
  onTimeout?: () => void;
}

export const useSessionTimeout = ({
  timeoutMinutes = 24 * 60,
  warningMinutes = 5,
  onWarning,
  onTimeout,
}: UseSessionTimeoutOptions = {}) => {
  const { data: session, status } = useSession();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningRef.current) {
      clearTimeout(warningRef.current);
    }

    if (status === "authenticated" && session) {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivityRef.current;

      if (timeSinceLastActivity < 5 * 60 * 1000) {
        lastActivityRef.current = now;

        const warningTime = (timeoutMinutes - warningMinutes) * 60 * 1000;
        warningRef.current = setTimeout(() => {
          if (onWarning) {
            onWarning();
          } else {
            if (
              confirm(
                "Your session will expire in 5 minutes. Do you want to stay logged in?"
              )
            ) {
              window.location.reload();
            } else {
              signOut({ callbackUrl: "/", redirect: true });
            }
          }
        }, warningTime);

        // Set logout timeou
        const logoutTime = timeoutMinutes * 60 * 1000;
        timeoutRef.current = setTimeout(() => {
          if (onTimeout) {
            onTimeout();
          } else {
            // Default timeout behavior
            signOut({ callbackUrl: "/", redirect: true });
          }
        }, logoutTime);
      }
    }
  }, [session, status, timeoutMinutes, warningMinutes, onWarning, onTimeout]);

  useEffect(() => {
    if (status === "authenticated" && session) {
      resetTimeout();

      // Listen for user activity
      const events = [
        "mousedown",
        "mousemove",
        "keypress",
        "scroll",
        "touchstart",
        "click",
      ];
      const handleActivity = () => {
        lastActivityRef.current = Date.now();
        resetTimeout();
      };

      events.forEach((event) => {
        document.addEventListener(event, handleActivity, true);
      });

      // Cleanup function
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (warningRef.current) clearTimeout(warningRef.current);
        events.forEach((event) => {
          document.removeEventListener(event, handleActivity, true);
        });
      };
    }
  }, [session, status, resetTimeout]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningRef.current) clearTimeout(warningRef.current);
    };
  }, []);

  return {
    resetTimeout,
    lastActivity: lastActivityRef.current,
  };
};
