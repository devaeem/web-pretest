"use client";

import api from "@/lib/api.call";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

export function useProfile() {
  // Client-only flag to prevent server-side rendering issues
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const { data, isPending, error } = useQuery({
    queryKey: ["profile"],
    queryFn: () =>
      isClient ? api.get("/auth/me").then((res) => res.data) : null,
    enabled: isClient,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // For unauthenticated users, provide a standardized response
  const result = {
    data: data || null,
    isAuthenticated: data !== null, // explicitly check for false
    isLoading: isPending,
    error,
  };

  return result;
}
