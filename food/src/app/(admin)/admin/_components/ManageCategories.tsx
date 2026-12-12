import { useState } from "react";
import { isAxiosError } from "axios";
import { Pencil, Trash } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CategoryType } from "../page";

type ManageCategoriesProps = {
  categories: CategoryType[];
  getCategories: () => Promise<void>;
  onDeleted: (id: string) => void;
};

/** Rename or delete categories. The API refuses to delete one that still has products. */
export const ManageCategories = ({ categories, getCategories, onDeleted }: ManageCategoriesProps) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline" className="h-9 rounded-full text-[14px]">
        <Pencil className="size-4" />
        Ангилал засах
      </Button>
    </DialogTrigger>
    <DialogContent className="max-h-[85vh] overflow-y-auto">
      <DialogHeader className="pr-12">
        <DialogTitle>Ангилал засах</DialogTitle>
        <DialogDescription>Нэрийг өөрчлөөд «Хадгалах» дарна уу.</DialogDescription>
      </DialogHeader>
      {categories.length === 0 ? (
        <p className="py-4 text-sm text-[#71717A]">Ангилал алга байна.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <CategoryRow
              key={category._id}
              category={category}
              getCategories={getCategories}
              onDeleted={onDeleted}
            />
          ))}
        </ul>
      )}
    </DialogContent>
  </Dialog>
);

type CategoryRowProps = {
  category: CategoryType;
  getCategories: () => Promise<void>;
  onDeleted: (id: string) => void;
};

const CategoryRow = ({ category, getCategories, onDeleted }: CategoryRowProps) => {
  const [name, setName] = useState(category.categoryName);
  const [pending, setPending] = useState(false);

  const trimmed = name.trim();
  const canSave = trimmed !== "" && trimmed !== category.categoryName;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || pending) return;
    setPending(true);
    try {
      await api.patch(`/category/${category._id}`, { categoryName: trimmed });
      setName(trimmed);
      toast.success("Ангиллын нэр шинэчлэгдлээ");
      await getCategories();
    } catch (error) {
      console.error("Failed to rename category:", error);
      toast.error("Нэрийг хадгалж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    if (pending || !window.confirm(`"${category.categoryName}" ангиллыг устгах уу?`)) return;
    setPending(true);
    try {
      await api.delete(`/category/${category._id}`);
      toast.success("Ангилал устгагдлаа");
      onDeleted(category._id);
      await getCategories();
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        const count = error.response.data?.productCount;
        toast.error(
          `Энэ ангилалд ${count} бүтээгдэхүүн байна. Эхлээд өөр ангилал руу шилжүүлэх эсвэл устгана уу.`
        );
      } else {
        console.error("Failed to delete category:", error);
        toast.error("Ангиллыг устгаж чадсангүй. Дахин оролдоно уу.");
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <li>
      <form onSubmit={handleSave} className="flex items-center gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          disabled={pending}
          aria-label="Ангиллын нэр"
          className="h-10 min-w-0 flex-1"
        />
        <Button type="submit" disabled={!canSave || pending} className="h-10">
          Хадгалах
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleDelete}
          disabled={pending}
          aria-label={`${category.categoryName} устгах`}
          className="size-10 border-[#EF4444]"
        >
          <Trash className="size-4 text-[#EF4444]" />
        </Button>
      </form>
    </li>
  );
};
