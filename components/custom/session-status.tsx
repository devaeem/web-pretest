"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface SessionStatusProps {
  timeoutMinutes?: number;
  showProgress?: boolean;
}

export const SessionStatus = ({
  timeoutMinutes = 24 * 60,
  showProgress = true,
}: SessionStatusProps) => {
  const { data: session, status } = useSession();
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [progress, setProgress] = useState<number>(100);

  useEffect(() => {
    if (status === "authenticated" && session) {
      const updateTime = () => {
        // Calculate time remaining based on session creation time
        // This is a simplified calculation - in a real app you'd get the actual session expiry from the server
        const sessionStartTime = Date.now(); // This should come from session data
        const sessionEndTime = sessionStartTime + timeoutMinutes * 60 * 1000;
        const now = Date.now();
        const remaining = Math.max(0, sessionEndTime - now);

        setTimeRemaining(remaining);

        // Calculate progress percentage
        const totalTime = timeoutMinutes * 60 * 1000;
        const elapsed = totalTime - remaining;
        const progressPercent = Math.max(
          0,
          Math.min(100, (elapsed / totalTime) * 100)
        );
        setProgress(progressPercent);
      };

      updateTime();
      const interval = setInterval(updateTime, 1000);

      return () => clearInterval(interval);
    }
  }, [session, status, timeoutMinutes]);

  const formatTime = (milliseconds: number) => {
    const hours = Math.floor(milliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  if (status !== "authenticated" || !session) {
    return null;
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-sm">Session Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Time Remaining:</span>
          <span className="font-mono">
            {timeRemaining > 0 ? formatTime(timeRemaining) : "Expired"}
          </span>
        </div>

        {showProgress && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Session Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          Session will expire in {formatTime(timeRemaining)}
        </div>
      </CardContent>
    </Card>
  );
};
