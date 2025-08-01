import { ModalForm } from "@/components/custom/modal/modal-from";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import React, { useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/api.call";
import { toast } from "sonner";
import { useProfile } from "@/hooks/use-profile";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateVoteModelProps {
  isOpen: boolean;
  onClose: () => void;
  model: "create" | "edit" | "view";
  categories: Category[];
  quoteId?: string;
  setQuoteId?: (quoteId: string) => void;
}
const QuoteSchema = z.object({
  title: z.string().min(1, { message: "กรุณากรอกชื่อโหวต" }),
  description: z.string().min(1, { message: "กรุณากรอกคำคม" }),
  category: z.string().min(1, { message: "กรุณากรอกหมวดหมู่" }),
  userId: z.string().optional(),
  countVotes: z
    .object({
      likes: z.number().optional(),
      unlikes: z.number().optional(),
    })
    .optional(),
  status: z.string().optional(),
});

type QuoteSchemaType = z.infer<typeof QuoteSchema>;

const QuoteModel = ({
  isOpen,
  onClose,
  model,
  categories,
  quoteId,
  setQuoteId,
}: CreateVoteModelProps) => {
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();
  const form = useForm<QuoteSchemaType>({
    resolver: zodResolver(QuoteSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      userId: "",
      status: "",
    },
  });
  console.log("form.formState.errors", form.formState.errors);

  const { mutate: quteCreate } = useMutation({
    mutationFn: async (data: QuoteSchemaType) =>
      await api.post("/quote", {
        title: data.title,
        description: data.description,
        categoryId: data.category,
        userId: profile?.id,
        status: data.status || "published",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["quotes-infinite"],
      });
      queryClient.invalidateQueries({
        queryKey: ["list-quote"],
      });
      toast.success("สร้างคำคมสำเร็จ");
      form.reset({
        title: "",
        description: "",
        category: "",
        userId: "",
        status: "",
      });
      onClose();
    },
    onError: () => {
      toast.error("สร้างคำคมไม่สำเร็จ");
    },
  });

  const { mutate: quteUpdate } = useMutation({
    mutationFn: async (data: QuoteSchemaType) =>
      await api.patch(`/quote/${quoteId}`, {
        title: data.title,
        description: data.description,
        categoryId: data.category,
        userId: profile?.id,
        status: data.status,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["quotes-infinite"],
      });
      queryClient.invalidateQueries({
        queryKey: ["list-quote"],
      });
      queryClient.invalidateQueries({
        queryKey: ["quote", quoteId],
      });
      toast.success("แก้ไขคำคมสำเร็จ");
      form.reset({
        title: "",
        description: "",
        category: "",
        userId: "",
        status: "",
      });
      onClose();
    },
    onError: () => {
      toast.error("แก้ไขคำคมไม่สำเร็จ", {
        description: "กรุณาลองใหม่อีกครั้ง",
      });
    },
  });

  const onSubmit = async (data: QuoteSchemaType) => {
    if (model === "create") {
      await quteCreate(data);
    } else if (model === "edit") {
      await quteUpdate(data);
    } else if (model === "view") {
      onClose();
    }
  };

  const { data: quote, isPending: quoteLoading } = useQuery({
    queryKey: ["quote", quoteId],
    queryFn: async () => await api.get(`/quote/${quoteId}`),
    enabled: !!quoteId && (model === "edit" || model === "view") && isOpen,
  });

  useEffect(() => {
    if (quoteId && (model === "edit" || model === "view")) {
      form.reset({
        title: quote?.data?.data?.title,
        description: quote?.data?.data?.description,
        category: quote?.data?.data?.categoryId,
        countVotes: {
          likes: quote?.data?.data?.countVotes?.likes || 0,
          unlikes: quote?.data?.data?.countVotes?.unlikes || 0,
        },
        status: quote?.data?.data?.status,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        category: "",
        userId: "",
        status: "",
      });
    }
  }, [quoteId, model, form, quote]);

  return (
    <ModalForm
      title={
        model === "create"
          ? "สร้างคำคม"
          : model === "edit"
          ? "แก้ไขคำคม"
          : "ดูคำคม"
      }
      isOpen={isOpen}
      onClose={() => {
        onClose();
        form.reset({
          title: "",
          description: "",
          category: "",
          userId: "",
          status: "",
        });
        setQuoteId?.("");
      }}
      methods={form}
      onSubmit={onSubmit}
      loading={form.formState.isSubmitting || form.formState.isLoading}
    >
      <div className="container mx-auto flex flex-col gap-4 mt-2">
        {model === "view" ? (
          <>
            {quoteLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="w-1/2 h-6" />
                <Skeleton className="w-2/3 h-6" />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="vote-title" className="text-sm font-medium">
                    หัวข้อ
                  </Label>
                  <p className="text-base text-gray-500">
                    {quote?.data?.data?.title}
                  </p>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <Label htmlFor="vote-title" className="text-sm font-medium">
              หัวข้อ
            </Label>
            <Input
              type="text"
              className={cn(form.formState.errors.title && "border-red-500")}
              placeholder="Quote Title"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-red-500">
                {form.formState.errors.title.message}
              </p>
            )}
            <p className="text-sm text-gray-500">
              ตั้งชื่อที่สื่อความหมายชัดเจน
            </p>
          </div>
        )}
        {model === "view" ? (
          <>
            {quoteLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="w-1/2 h-6" />
                <Skeleton className="w-2/3 h-6" />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="vote-title" className="text-sm font-medium">
                    หมวดหมู่
                  </Label>
                  <p className="text-base text-gray-500">
                    {quote?.data?.data?.category?.name}
                  </p>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <Label htmlFor="vote-title" className="text-sm font-medium">
                หมวดหมู่
              </Label>
              <Select
                value={form.watch("category") || ""}
                onValueChange={(value) =>
                  form.setValue("category", value, { shouldValidate: true })
                }
              >
                <SelectTrigger
                  className={cn(
                    "w-full",
                    form.formState.errors.category && "border-red-500"
                  )}
                >
                  <SelectValue placeholder="หมวดหมู่" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((category: Category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.category && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.category.message}
                </p>
              )}
              <p className="text-sm text-gray-500">
                ตั้งชื่อที่สื่อความหมายชัดเจน
              </p>
            </div>
          </>
        )}

        {model === "view" ? (
          <>
            {quoteLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="w-1/2 h-6" />
                <Skeleton className="w-2/3 h-6" />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="vote-quote" className="text-sm font-medium">
                    คำคมที่คุณชอบ
                  </Label>
                  <p className="text-base text-gray-500">
                    {quote?.data?.data?.description}
                  </p>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <Label htmlFor="vote-quote" className="text-sm font-medium">
              คำคมที่คุณชอบ
            </Label>
            <Textarea
              id="vote-quote"
              placeholder="คำคมที่คุณชอบ"
              className={cn(
                form.formState.errors.description && "border-red-500"
              )}
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-500">
                {form.formState.errors.description.message}
              </p>
            )}
            <p className="text-sm text-gray-500">
              คำคมที่คุณต้องการให้คนอื่นได้โหวต
            </p>
          </div>
        )}

        {model === "view" ? (
          <>
            {quoteLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="w-1/2 h-6" />
                <Skeleton className="w-2/3 h-6" />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="vote-title" className="text-sm font-medium">
                    สถานะ
                  </Label>
                  <p className="text-base text-gray-500">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        quote?.data?.data?.status === "pending"
                          ? "bg-yellow-200/80 text-yellow-900 border-yellow-900"
                          : quote?.data?.data?.status === "published"
                          ? "bg-green-200/20 text-green-900 border-green-900"
                          : "bg-red-200/20 text-red-900 border-red-900"
                      }`}
                    >
                      {quote?.data?.data?.status === "pending"
                        ? "รอการเผยแพร่"
                        : quote?.data?.data?.status === "published"
                        ? "เผยแพร่"
                        : "ยกเลิก"}
                    </Badge>
                  </p>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <Label htmlFor="vote-title" className="text-sm font-medium">
                สถานะ
              </Label>
              <Select
                value={form.watch("status") || "published"}
                onValueChange={(value) =>
                  form.setValue("status", value, { shouldValidate: true })
                }
              >
                <SelectTrigger
                  className={cn(
                    "w-full",
                    form.formState.errors.category && "border-red-500"
                  )}
                >
                  <SelectValue placeholder="สถานะ" />
                </SelectTrigger>
                <SelectContent defaultValue="published">
                  <SelectItem value="pending">รอการเผยแพร่</SelectItem>
                  <SelectItem value="published">เผยแพร่</SelectItem>
                  <SelectItem value="canceled">ยกเลิก</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.status && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.status.message}
                </p>
              )}
              <p className="text-sm text-gray-500">เลือกสถานะของคำคม</p>
            </div>
          </>
        )}

        {model === "view" && (
          <>
            {quoteLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="w-1/2 h-6" />
                <Skeleton className="w-2/3 h-6" />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="vote-status" className="text-sm font-medium">
                    จำนวนคนที่ชอบ
                  </Label>
                  <p className="text-base text-gray-500">
                    {quote?.data?.data?.countVotes?.likes || 0}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="vote-status" className="text-sm font-medium">
                    จำนวนคนที่ไม่ชอบ
                  </Label>
                  <p className="text-base text-gray-500">
                    {quote?.data?.data?.countVotes?.unlikes || 0}
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </ModalForm>
  );
};

export default QuoteModel;
