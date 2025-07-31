"use client";

import { useSessionTimeout } from "@/hooks/use-session-timeout";

interface SessionTimeoutProps {
  timeoutMinutes?: number;
  warningMinutes?: number;
}

export const SessionTimeout = ({
  timeoutMinutes = 24 * 60,
  warningMinutes = 5,
}: SessionTimeoutProps) => {
  useSessionTimeout({
    timeoutMinutes,
    warningMinutes,
    onWarning: () => {
      if (
        confirm(
          "Your session will expire in 5 minutes. Do you want to stay logged in?"
        )
      ) {
        window.location.reload();
      }
    },
    onTimeout: () => {
      console.log("Session expired");
    },
  });

  return null;
};
