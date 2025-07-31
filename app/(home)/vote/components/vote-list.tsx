"use client";
import React from "react";
import VoteCardSummary from "./vote-card-summary";
import VoteChart from "./vote-chart";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api.call";
import { useProfile } from "@/hooks/use-profile";
import ListVote from "./list-vote";
import { Skeleton } from "@/components/ui/skeleton";

const VoteList = () => {
  // Mock data for demonstration - replace with actual API call
  const { data: profile } = useProfile();
  const getVoteData = async () => {
    const response = await api.get(`/vote/summary/${profile?.id}`);
    return response?.data;
  };

  const { data: voteData, isPending } = useQuery({
    queryKey: ["vote-data"],
    queryFn: () => getVoteData(),
  });

  return (
    <div className="flex flex-col gap-4 mb-24">
      {isPending ? (
        <>
          <div className="flex flex-col gap-4 mb-24">
            <Skeleton className="w-full h-full" />
            <Skeleton className="w-full h-full" />
            <Skeleton className="w-full h-full" />
          </div>
        </>
      ) : (
        <>
          <VoteCardSummary voteData={voteData?.data} />
          <VoteChart voteData={voteData?.data} />
          <ListVote voteData={voteData?.data} />
        </>
      )}
    </div>
  );
};

export default VoteList;
