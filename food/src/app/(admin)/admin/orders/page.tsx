"use client";
import { ChevronsUpDown } from "lucide-react";
import { DatePickerWithRange } from "../_components/DatePicker";
import { Button } from "@/components/ui/button";
import AddressToggler from "./_components/AddressToggler";
import { PaginationAdmin } from "../_components/PaginationAdmin";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth, User } from "@/app/_providers/AuthProvider";
import { formatDate, isAfter, isBefore, isEqual, parseISO } from "date-fns";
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
    quantity: number;
  }>;
  shippingAddress: string;
  orderNumber?: string;
  customerName?: string;
  phone?: string;
  note?: string;
};
export default function Home() {
  const [orders, setOrders] = useState<ordersType[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<ordersType[]>([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const { user } = useAuth();
  const getAllOrders = useCallback(async () => {
    try {
      const { data } = await api.get(`/orders/all`);
      setOrders(data.order ?? []);
      setFilteredOrders(data.order ?? []);
    } catch (error) {
      console.error("Failed to load orders:", error);
      toast.error("Захиалга ачааллаж чадсангүй");
    }
  }, []);

  useEffect(() => {
    getAllOrders();
  }, [getAllOrders]);

  useEffect(() => {
    if (!dateRange || !dateRange.from) {
      setFilteredOrders(orders);
      return;
    }

    
    const filtered = orders.filter((order) => {
      const orderDate = parseISO(order.createdAt);

      
      if (dateRange.from && !dateRange.to) {
        return (
          isEqual(orderDate, dateRange.from) ||
          isAfter(orderDate, dateRange.from)
        );
      }

     
      if (dateRange.from && dateRange.to) {
        return (
          (isEqual(orderDate, dateRange.from) ||
            isAfter(orderDate, dateRange.from)) &&
          (isEqual(orderDate, dateRange.to) ||
            isBefore(orderDate, dateRange.to))
        );
      }

      return true;
    });

    setFilteredOrders(filtered);
  }, [dateRange, orders]);

  
  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
  };

  
  const resetFilters = () => {
    setDateRange(undefined);
    setFilteredOrders(orders);
  };
 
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
      <div className="bg-white md:min-h-[800px] rounded-lg px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between py-4">
          <div>
            <p className="text-xl font-bold">Захиалга</p>
            <p className="text-xs text-[#71717A]">
              {filteredOrders.length} захиалга
            </p>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <Select
              value={String(itemsPerPage)}
              onValueChange={handleItemsPerPageChange}
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Хуудсанд" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 / хуудас</SelectItem>
                <SelectItem value="10">10 / хуудас</SelectItem>
                <SelectItem value="20">20 / хуудас</SelectItem>
                <SelectItem value="50">50 / хуудас</SelectItem>
              </SelectContent>
            </Select>
            <DatePickerWithRange onDateRangeChange={handleDateRangeChange} />
            {dateRange && (
              <Button onClick={resetFilters} variant="outline">
                Шүүлтүүр арилгах
              </Button>
            )}
          </div>
        </div>
        {/* Phone: one card per order, everything visible without sideways scrolling. */}
        <ul className="md:hidden flex flex-col gap-3 pb-4">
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
                  <OrderStatusSelect order={order} />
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
              {order.note && <p className="mt-1 text-[#1E2643] break-words">📝 {order.note}</p>}
            </li>
          ))}
          {filteredOrders.length === 0 && (
            <li className="text-center py-8 text-gray-500">Сонгосон хугацаанд захиалга олдсонгүй</li>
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
                    {order.note && <p className="mt-1 text-[#1E2643]">📝 {order.note}</p>}
                  </td>
                  <td className="w-40 p-4">
                    <OrderStatusSelect order={order} />
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    Сонгосон хугацаанд захиалга олдсонгүй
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