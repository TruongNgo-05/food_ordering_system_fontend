import Categories from "./Categories";
import CustomerSearch from "./CustomerSearch";

export default function CustomerMenuFilters({
  keyword,
  onKeywordChange,
  placeholder,
  categories,
  activeCategoryId,
  onCategoryChange,
  resultsTargetId,
}) {
  const handleCategoryChange = (id) => {
    if (id === activeCategoryId) return;

    onCategoryChange(id);

    if (resultsTargetId) {
      window.requestAnimationFrame(() => {
        document.getElementById(resultsTargetId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  return (
    <div className="customer-menu-filters">
      <CustomerSearch
        keyword={keyword}
        onKeywordChange={onKeywordChange}
        placeholder={placeholder}
        ariaLabel="Tìm món ăn"
      />
      <Categories
        categories={categories}
        activeCategoryId={activeCategoryId}
        onChange={handleCategoryChange}
        className="category-list customer-menu-categories"
      />
    </div>
  );
}
