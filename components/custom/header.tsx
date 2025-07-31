"use client";

import Link from "next/link";
import React from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

import { Button } from "../ui/button";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Skeleton } from "../ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";
import { useProfile } from "@/hooks/use-profile";
import { SessionStatus } from "./session-status";

const Header = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { data: profile } = useProfile();

  const handleLogout = () => {
    signOut({ callbackUrl: "/", redirect: true });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center">
        <div className="mr-4 flex gap-2">
          <Link
            href="/home"
            className="mr-6 flex items-center gap-2 justify-center font-extrabold tracking-widest text-2xl"
          >
            <svg
              width="30"
              height="40"
              viewBox="0 0 30 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 0L20.4545 5.33333L0 25.3333V14.6667L15 0Z"
                fill="#06D1D4"
              />
              <path
                d="M2.90827 28.177L15 40L30 25.3334V14.6667L20.4545 5.33337L0 25.3334L0.0041688 25.3375L20.4545 5.33337V20.6667L11.25 29.6667V20.1324L2.90827 28.177Z"
                fill="#3628A0"
              />
            </svg>
            QuTra
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-between space-x-4 md:justify-end">
          <nav className="flex items-center space-x-6 ml-12 text-sm font-medium">
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/quote"
            >
              Quote
            </Link>
            <Link
              className="transition-colors hover:text-foreground/80 text-foreground/60"
              href="/vote"
            >
              Vote
            </Link>
          </nav>

          {/* Right section: user info / auth */}
          <div className="flex items-center space-x-2">
            {status === "loading" ? (
              <>
                <Skeleton className="w-10 h-4" />
                <Skeleton className="w-10 h-10 rounded-full" />
              </>
            ) : status === "unauthenticated" || !session ? (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/")}
                >
                  Login
                </Button>
                <Button size="sm" onClick={() => router.push("/register")}>
                  Register
                </Button>
              </div>
            ) : (
              <>
                <div className="hidden md:block">
                  <SessionStatus
                    timeoutMinutes={24 * 60}
                    showProgress={false}
                  />
                </div>
                <span className="text-sm font-medium">
                  {profile?.name.split(" ")[0]}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Avatar className="cursor-pointer">
                      <AvatarFallback className="uppercase font-extrabold">
                        {profile?.name.split(" ")[0][0] || "CN"}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={() => router.push("/profile")}>
                        Profile
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
