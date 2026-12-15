"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isAxiosError } from "axios";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Header } from "../(customer)/_components/Header";
import { Footer } from "../(customer)/_components/Footer";
import { useCart } from "../(customer)/_components/CartContext";
import { useAuth } from "../_providers/AuthProvider";
import { api } from "@/axios";
import { ProductImage } from "@/components/ProductImage";
import { COUNTRYSIDE, DELIVERY_FEE, PICKUP_POINTS, getDeliveryFee } from "@/lib/delivery";
import { BANK, DISTRICTS, LAST_ORDER_KEY, startPayment, successPath } from "./constants";

const fmt = (n: number) => `${n.toLocaleString("en-US")}₮`;

const baseSchema = z.object({
  email: z.string().trim(),
  password: z.string(),
  name: z.string().trim().min(2, "Нэрээ оруулна уу").max(80),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^[0-9]{8}$/, "8 оронтой утасны дугаар оруулна уу")),
  deliveryMethod: z.enum(["delivery", "pickup"]),
  pickupPoint: z.string(),
  district: z.string(),
  address: z.string().trim().max(500),
  note: z.string().trim().max(500).optional(),
});
// Buyers who are not signed in also fill in the account fields.
const makeSchema = (needsAccount: boolean) => baseSchema.superRefine((v, ctx) => {
  const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (needsAccount) {
    if (!z.string().email().safeParse(v.email).success) issue("email", "Имэйл хаягаа зөв оруулна уу");
    if (v.password.length < 8) issue("password", "Нууц үг хамгийн багадаа 8 тэмдэгт байна");
  }
  if (v.deliveryMethod === "pickup") {
    if (!v.pickupPoint) issue("pickupPoint", "Очиж авах байршлаа сонгоно уу");
    return;
  }
  if (!v.district) issue("district", "Дүүрэг / байршлаа сонгоно уу");
  if (v.address.length < 5) issue("address", "Дэлгэрэнгүй хаягаа оруулна уу");
});
type FormValues = z.input<typeof baseSchema>;
type ParsedValues = z.output<typeof baseSchema>;

const newKey = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

const inputCls =
  "h-12 w-full rounded-xl border border-[#1E2643]/15 bg-white px-4 text-base outline-none focus:border-[#1E2643] focus:ring-2 focus:ring-[#1E2643]/10";

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, hydrated, calculateTotal, clearCart, removeProducts, syncCart } = useCart();
  const { user, loading: authLoading, signUpOrIn, signOut } = useAuth();
  const needsAccount = !user;
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const leaving = useRef(false);
  // One key per checkout attempt: a double tap or a retry after a timeout returns the same order.
  const idempotencyKey = useRef<string>("");
  if (!idempotencyKey.current) idempotencyKey.current = newKey();

  // Some browsers bring this page back frozen instead of loading the address again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted && leaving.current) window.location.reload();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Only changes the text here; the API decides how the order is paid.
  const [payOnline, setPayOnline] = useState(false);
  const [sendsEmail, setSendsEmail] = useState(false);
  useEffect(() => {
    api.get("/payments/config").then(
      ({ data }) => {
        setPayOnline(data?.online === true);
        setSendsEmail(data?.email === true);
      },
      () => undefined,
    );
  }, []);

  const itemsTotal = Number(calculateTotal());

  const resolver = useMemo(() => zodResolver(makeSchema(needsAccount)), [needsAccount]);
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    setError,
    watch,
    formState: { errors },
  } = useForm<FormValues, unknown, ParsedValues>({
    resolver,
    defaultValues: { email: "", password: "", name: "", phone: "", deliveryMethod: "delivery", pickupPoint: "", district: "", address: "", note: "" },
  });

  const [deliveryMethod, district] = watch(["deliveryMethod", "district"]);
  const isPickup = deliveryMethod === "pickup";
  const isCountryside = !isPickup && district === COUNTRYSIDE;
  const deliveryFee = getDeliveryFee(deliveryMethod, district);
  const total = itemsTotal + deliveryFee;

  // Prefill from the account, without overwriting what the buyer typed.
  useEffect(() => {
    if (!user) return;
    const u = user as typeof user & { phoneNumber?: string };
    if (!getValues("name") && u.name) setValue("name", u.name);
    if (!getValues("phone") && u.phoneNumber && /^\d{8}$/.test(u.phoneNumber)) setValue("phone", u.phoneNumber);
    if (!getValues("address") && u.address && u.address !== "address not added") setValue("address", u.address);
  }, [user, getValues, setValue]);

  // One step for new and returning buyers. Returns false when the order can't go on.
  const openAccount = async (values: ParsedValues) => {
    try {
      await signUpOrIn({
        email: values.email,
        password: values.password,
        name: values.name,
        phoneNumber: values.phone,
        address: values.deliveryMethod === "delivery" ? values.address : undefined,
      });
      return true;
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) {
        setError(
          "password",
          { message: "Энэ имэйл бүртгэлтэй байна. Нууц үг буруу байна. Мартсан бол өөр имэйлээр бүртгүүлээрэй." },
          { shouldFocus: true },
        );
      } else if (status === 400) {
        setError("email", { message: "Имэйл хаягаа шалгана уу" }, { shouldFocus: true });
      } else if (status === 429) {
        toast.error("Хэт олон оролдлого. Хэдэн минутын дараа дахин оролдоно уу.");
      } else {
        toast.error("Бүртгэл үүсгэж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.");
      }
      return false;
    }
  };

  const onSubmit = async (values: ParsedValues) => {
    if (submitting || cartItems.length === 0) return;
    setSubmitting(true);
    try {
      if (needsAccount && !(await openAccount(values))) return;
      const { data } = await api.post("/orders", {
        idempotencyKey: idempotencyKey.current,
        items: cartItems.map((i) => ({ food: i.id, variant: i.variant, quantity: i.quantity })),
        deliveryMethod: values.deliveryMethod,
        pickupPoint: values.pickupPoint,
        customer: {
          name: values.name,
          phone: values.phone,
          district: values.district,
          address: values.address,
          note: values.note,
        },
        expectedTotal: total,
      });
      try {
        sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(data.order));
      } catch {
        // storage blocked — the success page falls back to a generic message
      }
      // The order exists now. If the payment page can't be opened, the success page has a pay button.
      const payUrl = data.order.payOnline ? await startPayment(data.order.payToken).catch(() => null) : null;
      clearCart();
      idempotencyKey.current = newKey();
      if (payUrl) {
        leaving.current = true; // keep the button disabled until the browser has left the page
        // "Back" from the payment page should open the order, not an empty checkout.
        window.history.replaceState(null, "", successPath(data.order));
        window.location.assign(payUrl);
      } else {
        router.replace(successPath(data.order));
      }
    } catch (error) {
      const res = isAxiosError(error) ? error.response : undefined;
      const msg: string | undefined = res?.data?.message;
      if (res?.status === 401) {
        await signOut();
        toast.error("Нэвтрэх хугацаа дууссан байна. Имэйл, нууц үгээ оруулаад дахин захиална уу.");
      } else if (res?.status === 409 && Array.isArray(res.data?.missing)) {
        removeProducts(res.data.missing.map(String));
        toast.error("Зарим бүтээгдэхүүн дууссан тул сагснаас хасагдлаа. Шалгаад дахин захиална уу.");
      } else if (res?.status === 409 && msg === "Price changed") {
        await syncCart().catch(() => false);
        toast.error("Үнэ өөрчлөгдсөн байна. Шинэ дүнгээ шалгаад дахин баталгаажуулна уу.");
      } else if (res?.status === 400 && msg === "Please choose a variant") {
        if (res.data?.product) removeProducts([String(res.data.product)]);
        toast.error("Өнгөө сонгоогүй бүтээгдэхүүн хасагдлаа. Өнгөө сонгоод дахин нэмнэ үү.");
      } else if (res?.status === 429) {
        toast.error("Хэт олон оролдлого. Хэдэн минутын дараа дахин оролдоно уу.");
      } else if (res?.status === 400) {
        toast.error("Мэдээллээ шалгаад дахин оролдоно уу.");
      } else {
        toast.error("Захиалга илгээж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.");
      }
    } finally {
      if (!leaving.current) setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Захиалга</h1>

        {!hydrated ? (
          <div className="mt-6 h-64 animate-pulse rounded-3xl bg-[#1E2643]/5" />
        ) : leaving.current ? (
          <div className="mt-6 rounded-3xl bg-white p-8 text-center" role="status">
            Төлбөрийн хуудас руу шилжиж байна...
          </div>
        ) : cartItems.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-white p-8 text-center">
            <p className="text-[#1E2643]/60">Таны сагс хоосон байна.</p>
            <Link
              href="/#products"
              className="mt-4 inline-flex h-11 items-center rounded-full bg-[#1E2643] px-6 font-semibold text-white"
            >
              Бүтээгдэхүүн үзэх
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px] lg:items-start"
          >
            <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 sm:p-6">
              {authLoading ? null : needsAccount ? (
                <div className="flex flex-col gap-4 border-b border-[#1E2643]/10 pb-5">
                  <div>
                    <h2 className="text-lg font-bold">Бүртгэл</h2>
                    <p className="mt-1 text-sm text-[#1E2643]/70">
                      Имэйл, нууц үгээ оруулахад бүртгэл шууд үүснэ. Өмнө нь бүртгүүлсэн бол тэр нууц үгээ оруулна уу.
                    </p>
                  </div>
                  <Field
                    label="Имэйл"
                    hint={sendsEmail ? "Захиалгын баталгааг энэ хаяг руу илгээнэ" : undefined}
                    error={errors.email?.message}
                  >
                    <input
                      {...register("email")}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Нууц үг" hint="8-аас доошгүй тэмдэгт" error={errors.password?.message}>
                    <span className="relative block">
                      <input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        maxLength={64}
                        className={`${inputCls} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Нууц үг нуух" : "Нууц үг харах"}
                        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#1E2643]/60"
                      >
                        {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                      </button>
                    </span>
                  </Field>
                </div>
              ) : (
                <p className="text-sm break-words text-[#1E2643]/70">
                  Бүртгэл: <span className="font-semibold text-[#1E2643]">{user?.email}</span>
                </p>
              )}
              <h2 className="text-lg font-bold">Хүргэлтийн мэдээлэл</h2>

              <Field label="Нэр" error={errors.name?.message}>
                <input {...register("name")} autoComplete="name" className={inputCls} />
              </Field>
              <Field label="Утасны дугаар" error={errors.phone?.message}>
                <input
                  {...register("phone")}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="99112233"
                  maxLength={10}
                  className={inputCls}
                />
              </Field>
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold">Хүлээн авах хэлбэр</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Choice label="Хүргүүлэх" detail={`Улаанбаатар хот дотор ${fmt(DELIVERY_FEE)}`}>
                    <input type="radio" value="delivery" {...register("deliveryMethod")} className={radioCls} />
                  </Choice>
                  <Choice label="Очиж авах" detail="Үнэгүй">
                    <input type="radio" value="pickup" {...register("deliveryMethod")} className={radioCls} />
                  </Choice>
                </div>
              </fieldset>

              {isPickup ? (
                <fieldset>
                  <legend className="mb-1.5 text-sm font-semibold">Очиж авах байршил</legend>
                  <div className="grid gap-2">
                    {PICKUP_POINTS.map((p) => (
                      <Choice key={p.id} label={p.address}>
                        <input type="radio" value={p.id} {...register("pickupPoint")} className={radioCls} />
                      </Choice>
                    ))}
                  </div>
                  {errors.pickupPoint && (
                    <p role="alert" className="mt-1.5 text-sm text-red-600">{errors.pickupPoint.message}</p>
                  )}
                </fieldset>
              ) : (
                <>
                  <Field label="Дүүрэг / байршил" error={errors.district?.message}>
                    <select {...register("district")} className={inputCls}>
                      <option value="">Сонгох</option>
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Дэлгэрэнгүй хаяг" error={errors.address?.message}>
                    <textarea
                      {...register("address")}
                      rows={3}
                      autoComplete="street-address"
                      placeholder="Хороо, байр, орц, давхар, тоот"
                      className={`${inputCls} h-auto py-3`}
                    />
                  </Field>
                </>
              )}
              <Field label="Нэмэлт тайлбар (заавал биш)" error={errors.note?.message}>
                <textarea {...register("note")} rows={2} className={`${inputCls} h-auto py-3`} />
              </Field>
            </section>

            <aside className="flex flex-col gap-4 rounded-3xl bg-white p-5 sm:p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold">Таны захиалга</h2>
              <ul className="flex flex-col gap-3">
                {cartItems.map((i) => (
                  <li key={i.key} className="flex items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#F6F6F6]">
                      <ProductImage src={i.image} alt={i.foodName} fill sizes="56px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="truncate font-semibold">{i.foodName}</p>
                      <p className="text-[#1E2643]/60">
                        {i.variant ? `${i.variant} · ` : ""}
                        {i.quantity} ш
                      </p>
                    </div>
                    <p className="text-sm font-semibold">{fmt(i.price * i.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2 border-t border-[#1E2643]/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#1E2643]/70">Бүтээгдэхүүн</span>
                  <span className="font-semibold">{fmt(itemsTotal)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#1E2643]/70">{isPickup ? "Очиж авах" : "Хүргэлт"}</span>
                  <span className="text-right font-semibold">
                    {isPickup ? "Үнэгүй" : isCountryside ? "Тусад нь тохирно" : fmt(deliveryFee)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between border-t border-[#1E2643]/10 pt-4 text-base">
                <span className="font-bold">Нийт дүн</span>
                <span className="font-display font-bold">{fmt(total)}</span>
              </div>
              <div className="rounded-2xl bg-[#F6F6F6] p-3 text-sm text-[#1E2643]/70">
                <p className="font-semibold text-[#1E2643]">
                  {payOnline ? "Төлбөр: Онлайнаар төлөх" : "Төлбөр: Дансаар шилжүүлэх"}
                </p>
                {payOnline
                  ? "Захиалга баталгаажуулмагц төлбөрийн хуудас нээгдэнэ. QR код эсвэл банкны аппаараа төлнө."
                  : BANK.account
                  ? "Захиалгын дугаараа гүйлгээний утга дээр бичнэ. Дансны мэдээлэл дараагийн алхамд гарна."
                  : "Захиалга өгсний дараа бид тантай холбогдож төлбөрийн мэдээллийг өгнө."}
              </div>
              <button
                type="submit"
                disabled={submitting || authLoading}
                className="h-12 w-full rounded-full bg-[#1E2643] text-base font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                {submitting ? "Илгээж байна..." : `${payOnline ? "Захиалаад төлөх" : "Захиалга баталгаажуулах"} · ${fmt(total)}`}
              </button>
            </aside>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}

const radioCls = "size-5 shrink-0 accent-[#1E2643]";

function Choice({ label, detail, children }: { label: string; detail?: string; children: React.ReactNode }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[#1E2643]/15 px-4 py-3 has-checked:border-[#1E2643] has-checked:bg-[#1E2643]/5">
      {children}
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {detail && <span className="block text-sm text-[#1E2643]/70">{detail}</span>}
      </span>
    </label>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="text-sm text-red-600">{error}</span>
      ) : (
        hint && <span className="text-sm text-[#1E2643]/60">{hint}</span>
      )}
    </label>
  );
}
