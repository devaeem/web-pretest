"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import { Votes } from "./quote";
import { useProfile } from "@/hooks/use-profile";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api.call";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ThumbsDown, ThumbsUp } from "lucide-react";
interface CardQuoteProps {
  id: string;
  title: string;
  description: string;
  initialVotes?: number;
  votes: Votes[];
  countVotes: number;
  hasVotes: boolean;
}
const VoteSchema = z.object({
  userId: z.string(),
  quoteId: z.string(),
});

type Vote = z.infer<typeof VoteSchema>;

const CardQuote = ({
  id,
  title,
  description,
  votes,
  countVotes,
  hasVotes,
}: CardQuoteProps) => {
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();
  const [localCountVotes, setLocalCountVotes] = useState(countVotes);

  const { mutate: vote } = useMutation({
    mutationFn: (data: Vote) => api.post("/vote", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotes-infinite"] });
      toast.success("โหวตสำเร็จ");
    },
    onError: () => {
      toast.error("โหวตไม่สำเร็จ หรือคุณได้โหวตแล้ว");
    },
  });

  useEffect(() => {
    setLocalCountVotes(countVotes);
  }, [countVotes]);

  const hasVote = votes.find((vote) => vote.userId === profile?.id)
    ? true
    : false;

  console.log(
    "hasVote",
    votes.find((vote) => vote.userId === profile?.id)
  );

  const handleLike = async (type: "like" | "unlike") => {
    try {
      const voteData = {
        userId: profile?.id || "",
        quoteId: id,
        status: type,
      };

      vote(voteData);
    } catch (error) {
      console.error("Error voting:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{description}</p>
      </CardContent>
      <CardFooter className="">
        {hasVote ? (
          <p className="text-sm text-gray-600">คุณได้โหวตแล้ว</p>
        ) : (
          <div className="flex  gap-2">
            <Button
              onClick={() => handleLike("like")}
              className={` transition-all duration-200  bg-blue-600 hover:bg-blue-700 text-white border border-blue-600`}
              disabled={hasVotes}
            >
              <ThumbsUp className="w-4 h-4" /> ถูกใจ
            </Button>
            <Button
              variant="outline"
              className="bg-red-600 hover:bg-red-700 text-white border border-red-600 hover:text-white"
              onClick={() => handleLike("unlike")}
              disabled={hasVotes}
            >
              <ThumbsDown className="w-4 h-4" /> ไม่ถูกใจ
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default CardQuote;
{
  /* <div className="flex items-center justify-between w-full">
<span className="text-sm text-gray-600">คะแนนโหวต:</span>
<span className="font-bold text-gray-900">{localCountVotes}</span>
</div> */
}
