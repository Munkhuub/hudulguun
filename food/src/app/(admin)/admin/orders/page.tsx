"use client";
import { ChevronsUpDown, Search } from "lucide-react";
import { DatePickerWithRange } from "../_components/DatePicker";
import { Button } from "@/components/ui/button";
import AddressToggler from "./_components/AddressToggler";
import { PaginationAdmin } from "../_components/PaginationAdmin";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth, User } from "@/app/_providers/AuthProvider";
import { endOfDay, formatDate, parseISO, startOfDay } from "date-fns";
import OrderStatusSelect from "./_components/OrderStatusSelect";
import { DateRange } from "react-day-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import OrderedFoodView from "./_components/OrderedFoodView";
import { api } from "@/axios";
import { UserProfile } from "@/app/(customer)/_components/UserProfile";
import { toast } from "sonner";
import { ORDER_STATUS_LABELS } from "@/app/(customer)/_components/OrderHistory";
import { cn } from "@/lib/utils";

const STATUS_TABS = ["Pending", "Paid", "Shipped", "Delivered", "Canceled"] as const;
const STATUS_DOT: Record<string, string> = {
  Pending: "bg-red-500",
  Paid: "bg-blue-500",
  Shipped: "bg-amber-500",
  Delivered: "bg-green-500",
  Canceled: "bg-zinc-400",
};

export type ordersType = {
  user: User | null;
  _id: string;
  totalPrice: number;
  deliveryFee?: number;
  status: string;
  createdAt: string;
  foodOrderItems: Array<{
    food: { foodName: string; image: string; _id: string } | null;
    variant?: string;
    preOrder?: boolean;
    quantity: number;
  }>;
  shippingAddress: string;
  orderNumber?: string;
  customerName?: string;
  phone?: string;
  note?: string;
  paidAt?: string; // set when Wire confirmed an online payment
};
export default function Home() {
  const [orders, setOrders] = useState<ordersType[]>([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const { user } = useAuth();
  const getAllOrders = useCallback(async () => {
    try {
      const { data } = await api.get(`/orders/all`);
      setOrders(data.order ?? []);
    } catch (error) {
      console.error("Failed to load orders:", error);
      toast.error("Захиалга ачааллаж чадсангүй");
    }
  }, []);

  useEffect(() => {
    getAllOrders();
  }, [getAllOrders]);

  // Filters, in order: date range → search text → status tab.
  const dateFiltered = useMemo(() => {
    if (!dateRange?.from) return orders;
    const from = startOfDay(dateRange.from).getTime();
    const to = dateRange.to ? endOfDay(dateRange.to).getTime() : Infinity;
    return orders.filter((order) => {
      const t = parseISO(order.createdAt).getTime();
      return t >= from && t <= to;
    });
  }, [orders, dateRange]);

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return dateFiltered;
    const qDigits = q.replace(/\D/g, "");
    return dateFiltered.filter((order) => {
      const texts = [
        order.customerName,
        order.user?.name,
        order.user?.email,
        order.orderNumber,
        order._id.slice(-6),
        order.shippingAddress,
        ...order.foodOrderItems.map((i) => i.food?.foodName),
      ];
      if (texts.some((v) => v && v.toLowerCase().includes(q))) return true;
      return !!qDigits && qDigits.length >= 3 && !!order.phone && order.phone.includes(qDigits);
    });
  }, [dateFiltered, query]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const order of searched) counts[order.status] = (counts[order.status] ?? 0) + 1;
    return counts;
  }, [searched]);

  const filteredOrders = useMemo(
    () => (statusFilter === "all" ? searched : searched.filter((o) => o.status === statusFilter)),
    [searched, statusFilter]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, query, dateRange]);

  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
  };

  const resetFilters = () => {
    setDateRange(undefined);
  };

  // Keep counts and tabs right after a status change.
  const handleStatusChange = useCallback((id: string, status: string) => {
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
  }, []);

  const isFiltered = statusFilter !== "all" || !!query.trim() || !!dateRange?.from;

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

 
  const currentOrders = useMemo(() => {
    return filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredOrders, indexOfFirstItem, indexOfLastItem]);

 
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };


  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); 
  };

  if (!user) {
    return null;
  }
  if (user.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#E4E4E7] flex flex-col gap-6 pt-6 pb-13 px-4 md:pl-6 md:pr-10">
      <div className="ml-auto">
        <UserProfile />
      </div>
      <div className="bg-white md:min-h-[800px] rounded-lg px-4 flex flex-col md:block">
        <div className="contents md:flex md:flex-row md:justify-between md:py-4">
          <div className="pt-4 pb-3 md:p-0">
            <p className="text-xl font-bold">Захиалга</p>
            <p className="text-xs text-[#71717A]">
              {filteredOrders.length} захиалга
            </p>
          </div>
          <div className="flex gap-3 max-md:order-1 max-md:pb-3">
            <Select
              value={String(itemsPerPage)}
              onValueChange={handleItemsPerPageChange}
            >
              <SelectTrigger className="w-[120px] shrink-0">
                <SelectValue placeholder="Хуудсанд" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 / хуудас</SelectItem>
                <SelectItem value="10">10 / хуудас</SelectItem>
                <SelectItem value="20">20 / хуудас</SelectItem>
                <SelectItem value="50">50 / хуудас</SelectItem>
              </SelectContent>
            </Select>
            <DatePickerWithRange className="max-md:min-w-0 max-md:flex-1" onDateRangeChange={handleDateRangeChange} />
            {dateRange && (
              <Button onClick={resetFilters} variant="outline" className="shrink-0">
                Шүүлтүүр арилгах
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-3 pb-4">
          <label className="relative block">
            <span className="sr-only">Захиалга хайх</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Нэр, утас, захиалгын дугаар…"
              className="h-11 w-full rounded-full border border-[#E4E4E7] bg-white pl-9 pr-4 text-base md:text-sm outline-none focus:border-[#18181B] md:max-w-sm"
            />
          </label>
          <div
            role="group"
            aria-label="Төлөвөөр шүүх"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {(["all", ...STATUS_TABS] as string[]).map((status) => {
              const active = statusFilter === status;
              const count = status === "all" ? searched.length : statusCounts[status] ?? 0;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-colors",
                    active
                      ? "border-[#18181B] bg-[#18181B] text-white"
                      : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]"
                  )}
                >
                  {status !== "all" && <span className={cn("size-2 rounded-full", STATUS_DOT[status])} aria-hidden />}
                  {status === "all" ? "Бүгд" : ORDER_STATUS_LABELS[status]}
                  <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-white/20" : "bg-[#F4F4F5]")}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {/* Phone: one card per order, everything visible without sideways scrolling. */}
        <ul className="md:hidden flex flex-col gap-3 pb-4 max-md:order-2">
          {currentOrders.map((order) => (
            <li key={order._id} className="rounded-xl border border-[#E4E4E7] p-4 text-sm text-[#71717A]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-black break-words">
                    {order.customerName || order.user?.name || order.user?.email || "Зочин"}
                  </p>
                  {order.phone && (
                    <a href={`tel:${order.phone}`} className="block text-[#0066CC] hover:underline">
                      {order.phone}
                    </a>
                  )}
                  <p className="text-xs">
                    {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`} ·{" "}<span className="whitespace-nowrap">
                    {formatDate(new Date(order.createdAt), "yyyy / MM / dd")}</span>
                  </p>
                </div>
                <div className="shrink-0">
                  <OrderStatusSelect order={order} onStatusChange={handleStatusChange} />
                </div>
              </div>
              <ul className="mt-3 flex flex-col gap-1 border-t border-[#F4F4F5] pt-3">
                {order.foodOrderItems.map((item, i) => (
                  <li key={(item.food?._id ?? "deleted") + i} className="flex justify-between gap-3">
                    <span className="min-w-0 text-[#1E2643]">
                      {item.food?.foodName ?? "Устгагдсан бүтээгдэхүүн"}
                      {item.variant ? <span className="block text-xs text-[#71717A]">{item.variant}</span> : null}
                    </span>
                    <span className="shrink-0">x{item.quantity}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-semibold text-black">
                {order.totalPrice.toLocaleString("en-US")}₮
                {!!order.deliveryFee && (
                  <span className="ml-2 text-xs font-normal text-[#71717A]">
                    Хүргэлт {order.deliveryFee.toLocaleString("en-US")}₮ орсон
                  </span>
                )}
              </p>
              {(order.shippingAddress || order.user?.address) && (
                <p className="mt-1 break-words">{order.shippingAddress || order.user?.address}</p>
              )}
              {order.paidAt && <PaidOnline at={order.paidAt} />}
              {order.note && <p className="mt-1 text-[#1E2643] break-words">📝 {order.note}</p>}
            </li>
          ))}
          {filteredOrders.length === 0 && (
            <li className="text-center py-8 text-gray-500">{isFiltered ? "Тохирох захиалга олдсонгүй" : "Одоогоор захиалга алга"}</li>
          )}
        </ul>
        <div className="hidden md:block overflow-auto max-h-[70vh]">
          <table className="text-[#71717A] w-full text-left">
            <thead className="w-full h-13 border-y-[1px] border-[#F4F4F5CC] ">
              <tr>
                <th className="w-14 text-black font-medium p-4">№</th>
                <th className="w-[213.5px] font-medium p-4">Захиалагч</th>
                <th className="w-40 font-medium p-4">
                  <p>Бүтээгдэхүүн</p>
                </th>
                <th className="h-full w-40 font-medium flex items-cente justify-between pl-4 pr-5 py-4">
                  <p>Огноо</p>
                  <div className="flex items-center">
                    <ChevronsUpDown className="size-4" />
                  </div>
                </th>
                <td className="w-40 font-medium p-4">Нийт</td>
                <td className="w-[213.5px] p-4">Хүргэлтийн хаяг</td>
                <th className="h-full w-40 font-medium flex items-cente justify-between pl-4 pr-5 py-4">
                  <p>Төлөв</p>
                  <div className="flex items-center">
                    <ChevronsUpDown className="size-4" />
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="w-full h-13 border-b-[1px] border-[#F4F4F5CC]">
              {currentOrders.map((order, index) => (
                <tr key={order._id}>
                  <th className="w-14 font-medium p-4">{indexOfFirstItem + index + 1}</th>
                  <th className="w-[213.5px] font-medium p-4 text-left">
                    <span className="block text-black">{order.customerName || order.user?.name || order.user?.email || "Зочин"}</span>
                    {order.phone && (
                      <a href={`tel:${order.phone}`} className="block text-xs text-[#0066CC] hover:underline">
                        {order.phone}
                      </a>
                    )}
                    <span className="block text-xs font-normal">
                      {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
                    </span>
                  </th>
                  <th className="w-40 font-medium p-4">
                    <OrderedFoodView order={order} />
                  </th>
                  <th className="w-40 font-medium p-4">
                    <p>
                      {formatDate(new Date(order.createdAt), "yyyy / MM / dd")}
                    </p>
                  </th>
                  <td className="w-40 font-medium p-4">
                    {order.totalPrice.toLocaleString("en-US")}₮
                    {!!order.deliveryFee && (
                      <span className="block text-xs font-normal">
                        Хүргэлт {order.deliveryFee.toLocaleString("en-US")}₮ орсон
                      </span>
                    )}
                  </td>
                  <td className="w-[213.5px] text-xs p-4">
                    <AddressToggler
                      address={order.shippingAddress || order.user?.address}
                      maxLength={57}
                    />
                    {order.paidAt && <PaidOnline at={order.paidAt} />}
                    {order.note && <p className="mt-1 text-[#1E2643]">📝 {order.note}</p>}
                  </td>
                  <td className="w-40 p-4">
                    <OrderStatusSelect order={order} onStatusChange={handleStatusChange} />
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    {isFiltered ? "Тохирох захиалга олдсонгүй" : "Одоогоор захиалга алга"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="h-16 md:ml-auto">
        <PaginationAdmin
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}

const PaidOnline = ({ at }: { at: string }) => (
  <p className="mt-1 text-sm font-semibold text-green-700">
    ✓ Онлайнаар төлсөн · {new Date(at).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short" })}
  </p>
);
