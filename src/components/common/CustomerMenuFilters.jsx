import Categories from "./Categories";
import SmartMenuSearch from "./SmartMenuSearch";

export default function CustomerMenuFilters({
  keyword,
  onKeywordChange,
  placeholder,
  categories,
  activeCategoryId,
  onCategoryChange,
  resultsTargetId,
  localFoods,
  onSearchSubmit,
  searchRightAddon = null,
}) {
  const handleCategoryChange = (id) => {
    if (id === activeCategoryId) return;

    onCategoryChange(id);

    if (resultsTargetId) {
      window.requestAnimationFrame(() => {
        document.getElementById(resultsTargetId)?.scrollIntoView?.({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  return (
    <div className="customer-menu-filters" role="group" aria-label="Tìm kiếm và lọc món ăn">
      <SmartMenuSearch
        keyword={keyword}
        onKeywordChange={onKeywordChange}
        onSearchSubmit={onSearchSubmit}
        activeCategoryId={activeCategoryId}
        placeholder={placeholder}
        localFoods={localFoods}
        rightAddon={searchRightAddon}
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
