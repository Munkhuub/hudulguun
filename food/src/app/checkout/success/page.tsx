"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Copy } from "lucide-react";
import { toast } from "sonner";
import { Header } from "../../(customer)/_components/Header";
import { Footer } from "../../(customer)/_components/Footer";
import { api } from "@/axios";
import { BANK, LAST_ORDER_KEY, MESSENGER_URL, ORDER_PHONE, startPayment } from "../constants";

type LastOrder = {
  orderNumber?: string;
  totalPrice?: number;
  deliveryMethod?: string;
  deliveryFee?: number;
  shippingAddress?: string;
  phone?: string;
  foodOrderItems?: { quantity: number; variant?: string }[];
};

// What the API knows about the order behind the buyer's link.
type PaymentView = LastOrder & {
  status: string;
  paid: boolean;
  canPay: boolean;
  countryside?: boolean;
  preOrder?: boolean;
  emailed?: boolean;
};

const POLL_MS = 4000;
const POLL_FOR_MS = 15 * 60 * 1000;

const fmt = (n: number) => `${n.toLocaleString("en-US")}₮`;

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Хууллаа");
  } catch {
    toast.error("Хуулж чадсангүй");
  }
};

function SuccessContent() {
  const params = useSearchParams();
  const token = params.get("t") ?? "";
  const [saved, setSaved] = useState<LastOrder | null>(null);
  const [payment, setPayment] = useState<PaymentView | null>(null);
  const [checked, setChecked] = useState(!token);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_KEY);
      const last: LastOrder | null = raw ? JSON.parse(raw) : null;
      // The link may be for another order than the last one made in this browser.
      if (last && (!params.get("n") || last.orderNumber === params.get("n"))) setSaved(last);
    } catch {
      // ignore
    }
  }, [params]);

  const check = useCallback(async () => {
    try {
      const { data } = await api.get(`/payments/${token}`);
      setPayment(data.order);
    } catch {
      // keep what is on screen; asked again in a few seconds
    } finally {
      setChecked(true);
    }
  }, [token]);

  useEffect(() => {
    if (token) check();
  }, [token, check]);

  // Buyers often pay in their bank app and come back here: keep asking until it is paid.
  const waiting = !!payment?.canPay;
  useEffect(() => {
    if (!waiting) return;
    const until = Date.now() + POLL_FOR_MS;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() < until) check();
    }, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [waiting, check]);

  const pay = async () => {
    if (opening) return;
    setOpening(true);
    try {
      const url = await startPayment(token);
      if (url) {
        window.location.assign(url);
        return; // stays disabled until the browser has left the page
      }
      await check();
    } catch {
      toast.error("Төлбөрийн хуудас нээгдсэнгүй. Түр хүлээгээд дахин оролдоно уу, эсвэл Messenger-ээр холбогдоно уу.");
    }
    setOpening(false);
  };

  // Back button from the payment page restores this page as it was: enable the button again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setOpening(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const order: LastOrder | null = payment ? { ...saved, ...payment } : saved;
  const orderNumber = order?.orderNumber || params.get("n") || "";
  const canceled = payment?.status === "Canceled";
  const title = payment?.paid
    ? "Төлбөр амжилттай төлөгдлөө"
    : canceled
      ? "Захиалга цуцлагдсан"
      : waiting
        ? "Төлбөрөө төлнө үү"
        : "Захиалга хүлээн авлаа!";

  if (!checked) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-16" role="status" aria-label="Ачааллаж байна">
        <div className="h-72 animate-pulse rounded-3xl bg-[#1E2643]/5" />
      </div>
    );
  }
  const hasBank = BANK.account !== "";

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-16">
      <div className="rounded-3xl bg-white p-6 text-center sm:p-8">
        {waiting || canceled ? (
          <Clock className="mx-auto size-14 text-[#1E2643]/60" strokeWidth={1.5} aria-hidden />
        ) : (
          <CheckCircle2 className="mx-auto size-14 text-[#1FBF73]" aria-hidden />
        )}
        <h1 className="font-display mt-4 text-2xl font-bold" aria-live="polite">{title}</h1>
        {orderNumber && (
          <p className="mt-2 text-[#1E2643]/70">
            Захиалгын дугаар: <span className="font-bold text-[#1E2643]">{orderNumber}</span>
          </p>
        )}
        {typeof order?.totalPrice === "number" && (
          <p className="font-display mt-1 text-xl font-bold">{fmt(order.totalPrice)}</p>
        )}
        {!!order?.deliveryFee && (
          <p className="mt-1 text-sm text-[#1E2643]/70">Хүргэлтийн {fmt(order.deliveryFee)} орсон</p>
        )}
        {order?.deliveryMethod === "pickup" && order.shippingAddress && (
          <p className="mt-1 text-sm text-[#1E2643]/70">{order.shippingAddress}</p>
        )}

        {payment?.paid ? (
          <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-[#F6F6F6] p-4 text-[#1E2643]/80">
            <p className="font-semibold text-[#1E2643]">Захиалга амжилттай боллоо. Баярлалаа!</p>
            <p>
              {payment.preOrder
                ? "Урьдчилсан захиалгын бараа ирмэгц бид тантай утсаар холбогдож, хүргэх өдрийг хэлнэ."
                : order?.deliveryMethod === "pickup"
                ? "Захиалга бэлэн болмогц бид тантай утсаар холбогдоно."
                : payment.countryside
                  ? "Орон нутгийн хүргэлтийн хугацаа, төлбөрийн талаар бид тантай утсаар холбогдоно."
                  : "Таны захиалга 24–48 цагийн дотор хүргэгдэнэ."}
            </p>
            {order?.deliveryMethod !== "pickup" && order?.shippingAddress && (
              <p className="text-sm break-words">{order.shippingAddress}</p>
            )}
            <p>
              Асуух зүйл байвал{" "}
              <a href={`tel:${ORDER_PHONE}`} className="font-semibold whitespace-nowrap text-[#0066CC] underline">
                {ORDER_PHONE}
              </a>{" "}
              дугаарт холбогдоорой.
            </p>
            {payment.emailed && <p className="text-sm">Захиалгын мэдээллийг имэйлээр тань илгээлээ.</p>}
          </div>
        ) : waiting ? (
          <div className="mt-6">
            <button
              type="button"
              onClick={pay}
              disabled={opening}
              className="h-12 w-full rounded-full bg-[#1E2643] text-base font-semibold text-white transition hover:bg-black disabled:opacity-60"
            >
              {opening ? "Нээж байна..." : `Төлбөр төлөх${typeof order?.totalPrice === "number" ? ` · ${fmt(order.totalPrice)}` : ""}`}
            </button>
            <p className="mt-3 text-sm text-[#1E2643]/70">
              Захиалга бүртгэгдсэн. QR код эсвэл банкны аппаараа төлнө. Төлсний дараа энэ хуудас өөрөө шинэчлэгдэнэ.
            </p>
          </div>
        ) : canceled ? null : (
        <div className="mt-6 rounded-2xl bg-[#F6F6F6] p-4 text-left text-sm">
          <p className="font-bold">Төлбөр төлөх</p>
          {hasBank ? (
            <dl className="mt-2 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2">
              {BANK.name && (
                <>
                  <dt className="text-[#1E2643]/60">Банк</dt>
                  <dd className="font-semibold">{BANK.name}</dd>
                  <span />
                </>
              )}
              <dt className="text-[#1E2643]/60">Данс</dt>
              <dd className="font-semibold">{BANK.account}</dd>
              <CopyBtn text={BANK.account} />
              {BANK.holder && (
                <>
                  <dt className="text-[#1E2643]/60">Хүлээн авагч</dt>
                  <dd className="font-semibold">{BANK.holder}</dd>
                  <span />
                </>
              )}
              {orderNumber && (
                <>
                  <dt className="text-[#1E2643]/60">Гүйлгээний утга</dt>
                  <dd className="font-semibold">{orderNumber}</dd>
                  <CopyBtn text={orderNumber} />
                </>
              )}
            </dl>
          ) : (
            <p className="mt-1 text-[#1E2643]/70">
              Бид таны {order?.phone ? `${order.phone} ` : ""}дугаар руу удахгүй холбогдож төлбөрийн мэдээллийг өгнө.
            </p>
          )}
        </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={MESSENGER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center rounded-full bg-[#0866FF] font-semibold text-white hover:opacity-90"
          >
            Facebook Messenger-ээр холбогдох
          </a>
          <Link
            href="/"
            className="flex h-12 items-center justify-center rounded-full border border-[#1E2643]/15 font-semibold hover:border-[#1E2643]/40"
          >
            Нүүр хуудас руу буцах
          </Link>
        </div>
      </div>
    </div>
  );
}

function CopyBtn({ text }: { text: string }) {
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label="Хуулах"
      className="flex size-9 items-center justify-center rounded-full hover:bg-[#1E2643]/5"
    >
      <Copy className="size-4" />
    </button>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={null}>
          <SuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
