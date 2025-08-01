"use client";

import React, { useRef, useCallback, useState } from "react";
import CardQuote from "./card-quote";
import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/lib/api.call";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { useProfile } from "@/hooks/use-profile";

export interface Votes {
  id: string;
  userId: string;
}

export interface Quote {
  id: string;
  title: string;
  description: string;
  votes: Votes[];
  countVotes: number;
}

const Quote = () => {
  const { data: profile } = useProfile();
  const pageSize = 2;
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  const getQuotes = async ({ pageParam = 1 }) => {
    const response = await api.get(
      `/quote?page=${pageParam}&pageSize=${pageSize}&search=${debouncedSearch}`
    );
    return response.data;
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ["quotes-infinite", debouncedSearch],
    queryFn: getQuotes,
    getNextPageParam: (lastPage, allPages) => {
      const currentPage = allPages.length;

      const total =
        lastPage.total || lastPage.totalCount || lastPage.count || 0;
      const totalPages = Math.ceil(total / pageSize);

      if (total === 0) {
        const currentPageData = lastPage.data || lastPage.quotes || [];
        return currentPageData.length === pageSize
          ? currentPage + 1
          : undefined;
      }

      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: true,
  });

  const lastQuoteRef = useCallback(
    (node: HTMLDivElement) => {
      if (isFetchingNextPage) return;

      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  const allQuotes =
    data?.pages.flatMap((page) => page.data || page.quotes || []) || [];

  if (isLoading) {
    return (
      <div className="container mx-auto flex justify-center items-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>กำลังโหลดคำคม...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-500 mb-4">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
          <p className="text-sm text-gray-500 mb-4">{error?.message}</p>
          <Button onClick={() => window.location.reload()}>ลองใหม่</Button>
        </div>
      </div>
    );
  }

  const handleLoadMore = () => {
    fetchNextPage();
  };
  //chck all quote is has vote if profile is login
  const hasVotes = profile?.id
    ? allQuotes.some((quote) =>
        quote.votes.some((vote: Votes) => vote.userId === profile?.id)
      )
    : false;

  return (
    <div className="container mx-auto flex flex-col gap-4 mt-2 mb-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">คำคมที่คุณอาจถูกใจ</p>
        {allQuotes.length > 0 && (
          <p className="text-sm text-gray-500">
            แสดง {allQuotes.length} รายการ
          </p>
        )}
      </div>

      <Input
        placeholder="ค้นหา"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />

      {/* Debug panel - uncomment to see debug info */}
      {/*
      <div className="bg-gray-100 p-4 rounded-lg text-xs">
        <p>
          <strong>Debug Info:</strong>
        </p>
        <p>Search: "{search}"</p>
        <p>Debounced Search: "{debouncedSearch}"</p>
        <p>hasNextPage: {String(hasNextPage)}</p>
        <p>isFetchingNextPage: {String(isFetchingNextPage)}</p>
        <p>Total Quotes: {allQuotes.length}</p>
        <p>Pages Loaded: {data?.pages.length || 0}</p>
      </div>
      */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {allQuotes.map((item: Quote, index: number) => {
          if (allQuotes.length === index + 1) {
            return (
              <div key={index} ref={lastQuoteRef}>
                <CardQuote
                  id={item.id}
                  title={item.title}
                  description={item.description}
                  votes={item.votes}
                  countVotes={item.countVotes}
                  hasVotes={hasVotes}
                />
              </div>
            );
          }
          return (
            <CardQuote
              key={index}
              id={item.id}
              title={item.title}
              description={item.description}
              votes={item.votes}
              countVotes={item.countVotes}
              hasVotes={hasVotes}
            />
          );
        })}
      </div>

      {isFetchingNextPage && (
        <div className="flex justify-center items-center py-4">
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm text-gray-500">กำลังโหลดเพิ่มเติม...</span>
          </div>
        </div>
      )}

      {hasNextPage && !isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <Button
            onClick={handleLoadMore}
            variant="outline"
            className="px-6"
            disabled={!hasNextPage || isFetchingNextPage}
          >
            {isFetchingNextPage ? "กำลังโหลด..." : "โหลดเพิ่มเติม"}
          </Button>
        </div>
      )}

      {!hasNextPage && allQuotes.length > 0 && (
        <div className="flex justify-center py-4">
          <p className="text-sm text-gray-500">ไม่มีข้อมูลเพิ่มเติมแล้ว</p>
        </div>
      )}

      {allQuotes.length === 0 && !isLoading && (
        <div className="flex justify-center items-center min-h-[200px]">
          <p className="text-gray-500">
            {debouncedSearch
              ? `ไม่พบคำคมที่ค้นหา "${debouncedSearch}"`
              : "ไม่พบคำคม"}
          </p>
        </div>
      )}
    </div>
  );
};

export default Quote;
