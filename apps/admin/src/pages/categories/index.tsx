import { useSnapshot } from "@/hooks/use-snapshot";
import { CategoryEditor } from "./components/category-editor";

export function CategoriesPage() {
  const { data } = useSnapshot();
  return data ? (
    <CategoryEditor
      key={JSON.stringify(data.categories)}
      initial={data.categories}
    />
  ) : null;
}
