import { getBanner, getCategories } from "./userService";

export async function getMenuCategories() {
  const response = await getCategories();
  const categories = response.data?.data?.content || [];
  return [{ id: 0, name: "Tất cả" }, ...categories.map(({ id, name }) => ({ id, name }))];
}

export async function getMenuBanners() {
  const response = await getBanner();
  return (response.data?.data || []).map(({ id, title, description, imageUrl }) => ({
    id, title, desc: description, image: imageUrl,
  }));
}
