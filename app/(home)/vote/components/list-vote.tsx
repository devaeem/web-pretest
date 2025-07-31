"use client";
import React from "react";
import { VoteData } from "./vote-card-summary";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const ListVote = ({ voteData }: { voteData: VoteData }) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-medium">รายการคำคมที่เคยโหวต</h3>
      </div>
      {voteData?.listUserVote && voteData?.listUserVote?.length > 0 && (
        <div className="flex flex-col gap-2">
          {voteData?.listUserVote?.map((item) => (
            <Card key={item?.id}>
              <CardHeader>
                <CardTitle>{item?.quote?.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{item?.quote?.description}</p>
              </CardContent>
              <CardFooter>
                <p>{item?.status === "like" ? "ถูกใจ" : "ไม่ถูกใจ"}</p>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ListVote;
