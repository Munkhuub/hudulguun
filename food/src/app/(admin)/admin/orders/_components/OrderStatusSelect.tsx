"use client";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronsUpDown } from "lucide-react";
import { ordersType } from "../page";
import { toast } from "sonner";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { api } from "@/axios";
import { isAxiosError } from "axios";
type statusProps = {
  order: ordersType;
  onStatusChange?: (id: string, status: string) => void;
};

import { ORDER_STATUS_LABELS as STATUS_LABELS } from "@/app/(customer)/_components/OrderHistory";

const statusOptions = ["Pending", "Paid", "Shipped", "Delivered", "Canceled"];

const OrderStatusSelect = ({ order, onStatusChange }: statusProps) => {
  const [newStatus, setNewStatus] = useState(order.status);
  const handleSelectStatus = async (status: string) => {
    const previous = newStatus;
    setNewStatus(status);
    try {
      await api.put(`/orders/${order._id}`, { status });
      toast.success("Төлөв шинэчлэгдлээ");
      onStatusChange?.(order._id, status);
    } catch (error) {
      console.error("Failed to update status", error);
      setNewStatus(previous); // revert so the UI matches the database
      const soldOut = isAxiosError(error) && error.response?.status === 409;
      toast.error(soldOut ? "Барааны үлдэгдэл хүрэлцэхгүй тул захиалгыг сэргээж чадсангүй" : "Төлөв шинэчилж чадсангүй");
    }
  };

  const borderColorClass =
    newStatus === "Pending"
      ? "border-red-500"
      : newStatus === "Delivered"
      ? "border-green-500"
      : "";

  return (
    <Select value={newStatus} onValueChange={handleSelectStatus}>
      <SelectTrigger
        className={cn(
          "rounded-full flex gap-2",
          borderColorClass,
          newStatus === "Pending" && "focus:ring-red-500",
          newStatus === "Delivered" && "focus:ring-green-500"
        )}
      >
        <SelectValue placeholder="Хүлээгдэж буй" />
        <div className="flex items-center">
          <ChevronsUpDown className="size-4" />
        </div>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {statusOptions.map((status, index) => (
            <SelectItem key={index} value={status}>
              {STATUS_LABELS[status] ?? status}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default OrderStatusSelect;
