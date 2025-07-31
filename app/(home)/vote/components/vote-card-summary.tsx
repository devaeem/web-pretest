"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, ThumbsDown, Quote, TrendingUp } from "lucide-react";
import React from "react";

export interface VoteData {
  allvote: {
    allvote: number;
    like: number;
    unlike: number;
  };
  quote: number;
  quotePop: number;
  listUserVote: {
    id: string;
    quoteId: string;
    status: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
    quote: {
      id: string;
      title: string;
      description: string;
      categoryId: string;
      status: string;
      userId: string;
      createdAt: string;
      updatedAt: string;
    };
  }[];
}
const VoteCardSummary = ({ voteData }: { voteData: VoteData }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {/* Total Votes Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-blue-800">
              จำนวนการโหวตทั้งหมด
            </CardTitle>
            <div className="p-2 bg-blue-100 rounded-full">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900 mb-1">
                {voteData?.allvote?.allvote}
              </div>
              <Badge variant="secondary" className="bg-blue-200 text-blue-800">
                โหวตทั้งหมด
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-blue-200">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <ThumbsUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">
                    ถูกใจ
                  </span>
                </div>
                <div className="text-xl font-bold text-green-800">
                  {voteData?.allvote?.like}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <ThumbsDown className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-700">
                    ไม่ถูกใจ
                  </span>
                </div>
                <div className="text-xl font-bold text-red-800">
                  {voteData?.allvote?.unlike}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total Quotes Card */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-purple-800">
              จำนวนคำคมทั้งหมด
            </CardTitle>
            <div className="p-2 bg-purple-100 rounded-full">
              <Quote className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-900 mb-2">
              {voteData?.quote}
            </div>
            <Badge
              variant="secondary"
              className="bg-purple-200 text-purple-800"
            >
              คำคมทั้งหมด
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Popular Quotes Card */}
      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-green-800">
              คำคมยอดนิยม
            </CardTitle>
            <div className="p-2 bg-green-100 rounded-full">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-900 mb-2">
              {voteData?.quotePop}
            </div>
            <Badge variant="secondary" className="bg-green-200 text-green-800">
              ยอดนิยม
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VoteCardSummary;
