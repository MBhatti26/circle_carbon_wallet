"use client";
import { Card } from "@/components/ui/card";
import { TransferForm } from "./TransferForm";

export const TransferView = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card>
          <TransferForm />
        </Card>
      </div>
    </div>
  );
};
