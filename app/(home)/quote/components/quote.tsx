"use client";
import { DataTable } from "@/components/custom/data-table";
import Paginations from "@/components/custom/pagination";
import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";
import QuoteModel from "./modal/quote-model";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api.call";
import { Badge } from "@/components/ui/badge";
// import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { useProfile } from "@/hooks/use-profile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Vote {
  id: string;
  title: string;
  description: string;
  status: string;
  category: {
    name: string;
  };
  _count: {
    votes: number;
  };
}

const CreateQuote = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit" | "view">("create");
  const [quoteId, setQuoteId] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const debouncedSearch = useDebounce(search, 500);
  const { data: profile } = useProfile();
  const [status, setStatus] = useState<string>("");
  const [sort, setSort] = useState<string>("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const columns: ColumnDef<Vote>[] = [
    {
      header: "หัวข้อ",
      accessorKey: "title",
      cell: ({ row }) => {
        return <div className="text-base font-bold">{row.original.title}</div>;
      },
    },
    {
      header: "รายละเอียด",
      accessorKey: "description",
      cell: ({ row }) => {
        return (
          <div className="text-base font-bold">{row.original.description}</div>
        );
      },
    },
    {
      header: "หมวดหมู่",
      accessorKey: "category",
      cell: ({ row }) => {
        return (
          <div className="text-base font-bold">
            {row.original.category?.name}
          </div>
        );
      },
    },
    {
      header: "สถานะ",
      accessorKey: "status",
      cell: ({ row }) => {
        return (
          <div className="text-base font-bold flex items-center gap-2">
            <Badge
              variant="outline"
              className={`text-xs ${
                row.original.status === "pending"
                  ? "bg-yellow-200/80 text-yellow-900 border-yellow-900"
                  : row.original.status === "published"
                  ? "bg-green-200/20 text-green-900 border-green-900"
                  : "bg-red-200/20 text-red-900 border-red-900"
              }`}
            >
              {row.original.status === "pending"
                ? "รอการเผยแพร่"
                : row.original.status === "published"
                ? "เผยแพร่"
                : "ยกเลิก"}
            </Badge>
          </div>
        );
      },
    },
    {
      header: "จำนวนการโหวต",
      accessorKey: "votes",
      cell: ({ row }) => {
        return (
          <div className="text-base font-bold">{row.original._count.votes}</div>
        );
      },
    },

    {
      header: "",
      accessorKey: "handle",
      cell: ({ row }) => {
        return (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setMode("view");
                setQuoteId(row.original.id);
                setIsOpen(true);
              }}
            >
              View
            </Button>
            <Button
              onClick={() => {
                setMode("edit");
                setQuoteId(row.original.id);
                setIsOpen(true);
              }}
              disabled={row.original._count.votes >= 1}
            >
              Edit
            </Button>
          </div>
        );
      },
    },
  ];

  const getQuotes = async (
    page: number,
    pageSize: number,
    search: string,
    userId: string | undefined,
    status: string,
    sort: string
  ) => {
    const response = await api.get(
      `/quote?page=${page}&pageSize=${pageSize}&search=${search}&userId=${userId}&status=${status}&sort=${sort}`
    );
    return response?.data;
  };

  const getCategory = async () => {
    const response = await api.get("/quote-categories?page=1&pageSize=999");
    return response?.data?.data;
  };

  const { data: quotes, isPending } = useQuery({
    queryKey: [
      "list-quote",
      page,
      pageSize,
      debouncedSearch,
      profile?.id,
      status,
      sort,
    ],
    queryFn: () =>
      getQuotes(page, pageSize, debouncedSearch, profile?.id, status, sort),
  });

  const { data: categories } = useQuery({
    queryKey: ["category"],
    queryFn: () => getCategory(),
  });

  return (
    <>
      <QuoteModel
        model={mode}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        categories={categories}
        quoteId={quoteId}
        setQuoteId={setQuoteId}
      />
      <div className="flex flex-col gap-6">
        <div className="container mx-auto flex flex-col gap-4 mt-2 mb-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">รายการคำคมที่คุณสร้าง</p>
            <Button onClick={() => setIsOpen(true)}>สร้างคำคม</Button>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex gap-2 justify-between">
              <Input
                type="text"
                placeholder="ค้นหา"
                className="w-1/2"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
              />
              {status}
              {status && (
                <Button variant="outline" onClick={() => setStatus("")}>
                  ล้างการค้นหา
                </Button>
              )}
              {/* filter */}
              <div className="flex gap-2 ">
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                    สถานะ
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setStatus("pending")}>
                      รอการเผยแพร่
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatus("published")}>
                      เผยแพร่
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatus("cancel")}>
                      ยกเลิก
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                    sort by
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setSort("asc")}>
                      ASC
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSort("desc")}>
                      DESC
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {isPending ? (
                <div className="flex items-center justify-center p-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                  <span className="ml-2 text-sm text-gray-600">
                    กำลังค้นหา...
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <DataTable columns={columns} data={quotes?.data || []} />
                  <Paginations
                    totalItems={quotes?.meta?.total || 0}
                    itemsPerPage={quotes?.meta?.pageSize || 10}
                    currentPage={quotes?.meta?.page || 1}
                    onPageChange={(page) => setPage(page)}
                    onItemsPerPageChange={(pageSize) => setPageSize(pageSize)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateQuote;
