import Category from "../models/category.model";

export const createCategory = async (name: string) => {
  return await Category.create({ name });
};

export const getAllCategories = async () => {
  return await Category.find().sort({ createdAt: -1 });
};

export const updateCategoryById = async (id: string, name: string) => {
  return await Category.findByIdAndUpdate(id, { name }, { new: true });
};

export const deleteCategoryById = async (id: string) => {
  return await Category.findByIdAndDelete(id);
};

export const findByNameCI = async (name: string) => {
  return await Category.findOne({
    name: { $regex: `^${name}$`, $options: "i" },
  });
};
