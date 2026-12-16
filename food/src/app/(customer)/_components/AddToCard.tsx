import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { FoodsType } from "./Foods";
import { useCart } from "./CartContext";
import { ProductImage } from "@/components/ProductImage";
import { PriceTag } from "@/components/PriceTag";
import { StockBadge } from "@/components/StockBadge";
import { isSoldOut } from "@/lib/stock";
import { getPrice } from "@/lib/price";
import { getPhotoAlt } from "@/lib/product-content";
import { useProductContent } from "@/components/SiteContentProvider";

type AddToCardProps = {
  food: FoodsType;
};

const fmt = (n: number) => `${n.toLocaleString("en-US")}₮`;

export const AddToCard = ({ food }: AddToCardProps) => {
  const getContent = useProductContent();
  const variants = food.variants ?? [];
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState(variants[0] ?? "");
  const [open, setOpen] = useState(false);
  const { addToCart, roomFor } = useCart();
  // How many more fit: the stock minus what is in the cart already.
  const room = roomFor(food);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuantity(1);
      setVariant(variants[0] ?? "");
    }
  };

  const canAdd = quantity <= room && (!variants.length || variants.includes(variant));

  if (isSoldOut(food)) {
    return (
      <Button
        disabled
        className="mt-3 h-12 w-full rounded-full bg-[#1E2643]/10 text-base font-medium text-[#1E2643] shadow-none disabled:opacity-100"
      >
        Дууссан
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="mt-3 h-12 w-full rounded-full bg-[#1E2643] text-base font-medium text-white shadow-none hover:bg-[#141A30]">
          <Plus className="size-4" />
          {food.isPreOrder ? "Урьдчилан захиалах" : "Сагсанд нэмэх"}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl p-4 sm:max-w-2xl sm:p-6">
        <div className="flex min-w-0 flex-col gap-5 md:flex-row md:gap-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F6F6F6] md:w-1/2 md:self-start">
            <ProductImage src={food.image} alt={getPhotoAlt(food)} fill sizes="(min-width: 768px) 320px, 90vw" className="object-cover" />
          </div>

          <div className="flex min-w-0 flex-col gap-5 md:w-1/2">
            <div>
              <DialogTitle className="font-display pr-10 text-xl font-bold sm:text-2xl">{food.foodName}</DialogTitle>
              <DialogDescription className="mt-2 line-clamp-4 text-sm whitespace-pre-line text-[#1E2643]/60">
                {getContent(food._id)?.summary ?? food.ingredients}
              </DialogDescription>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <PriceTag product={food} className="font-display text-xl font-bold" />
                <StockBadge product={food} />
              </div>
              {food.isPreOrder && (
                <p className="mt-2 text-sm text-[#1E2643]/70">Бараа ирмэгц бид тантай холбогдож, хүргэх өдрийг хэлнэ.</p>
              )}
            </div>

            {/* A single colour is nothing to choose: it is selected already and still goes on the order. */}
            {variants.length > 1 && (
              <fieldset className="min-w-0">
                <legend className="mb-2 text-sm font-bold">Өнгө сонгох</legend>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={variant === v}
                      onClick={() => setVariant(v)}
                      className={`h-11 rounded-full px-4 text-sm font-semibold transition ${
                        variant === v ? "bg-[#1E2643] text-white" : "bg-[#F6F6F6] hover:bg-[#1E2643]/10"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="flex items-center justify-between rounded-2xl bg-[#F6F6F6] p-3">
              <span className="text-sm font-bold">Тоо ширхэг</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="flex size-10 items-center justify-center rounded-full bg-white disabled:opacity-40"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Тоо хасах"
                >
                  <Minus className="size-4" />
                </button>
                <span className="min-w-8 text-center font-bold">{quantity}</span>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center rounded-full bg-white disabled:opacity-40"
                  onClick={() => setQuantity((q) => Math.min(room, q + 1))}
                  disabled={quantity >= room}
                  aria-label="Тоо нэмэх"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            {room < 1 && (
              <p role="status" className="text-sm text-[#8A4B00]">Үлдсэн бүх бараа таны сагсанд орсон байна.</p>
            )}
            <Button
              type="button"
              disabled={!canAdd}
              className="h-12 w-full rounded-full bg-[#1E2643] text-base font-semibold text-white hover:bg-black"
              onClick={() => {
                addToCart(food, quantity, variant);
                handleOpenChange(false);
              }}
            >
              Сагсанд нэмэх · {fmt(getPrice(food).current * quantity)}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
