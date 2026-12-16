import { Schema, model } from "mongoose";

const foodSchema = new Schema({
  foodName: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  // Pieces left. null = not counted (always available), 0 = sold out. Ignored while isPreOrder is on.
  stock: {
    type: Number,
    default: null,
    min: 0,
  },
  // While isPreOrder is on, customers pay preOrderPrice (if there is one) instead of price.
  preOrderPrice: {
    type: Number,
    default: null,
  },
  isPreOrder: {
    type: Boolean,
    default: false,
  },
  image: {
    type: String,
    required: true,
  },
  ingredients: {
    type: String,
    required: true,
  },
  // Colour/variant options, e.g. ["Бүдэг өнгө", "Тод өнгө"]. Empty = no choice needed.
  variants: {
    type: [String],
    default: [],
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: "category",
    required: true,
  },
  createdAt: {
    type: Date,
    required: true,
  },
  updatedAt: {
    type: Date,
    required: true,
  },
});

export const foodModel = model("food", foodSchema);
