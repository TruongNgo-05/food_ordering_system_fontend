import NotificationPopup from "../../components/customer/NotificationPopup";
import {
  useState,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import { toast } from "react-toastify";
import { T } from "../../constants/customerTheme";
import { EmptyState } from "../../components/customer/SharedUI";
import MenuItemCard from "../../components/customer/MenuItemCard";
import FoodImage from "../../components/common/FoodImage";
import Banner from "../../components/customer/Banner";
import UserHeader from "../../components/user/UserHeader";
import CustomerMenuFilters from "../../components/common/CustomerMenuFilters";
import CustomerLoadingModal from "../../components/common/CustomerLoadingModal";
import Header from "../../layouts/customer/Header";
import AppPagination from "../../components/common/AppPagination";
import { getBanner, getCategories, getFoods } from "../../services/userService";
import { useCustomerData } from "../../hooks/useCustomerData";
import { confirmLoginWithModal } from "../../utils/authGuards";
import { useAuth } from "../../hooks/useAuth";
import Footer from "../../layouts/Footer";

let cachedHomeView = null;

const getTimeGreeting = (hour) => {
  if (hour < 5 || hour >= 18) return "Chào buổi tối";
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 13) return "Chào buổi trưa";
  return "Chào buổi chiều";
};

const Home = () => {
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const [restoredView] = useState(() =>
    navigationType === "POP" ? cachedHomeView : null,
  );
  const skipInitialFoodsFetch = useRef(Boolean(restoredView));
  const skipInitialSearchDebounce = useRef(Boolean(restoredView));
  const restoredScrollY = useRef(restoredView?.scrollY ?? null);
  const homeViewRef = useRef(null);
  const flyingFoodId = useRef(0);

  const { isLoggedIn } = useAuth();

  const { favorites, cartMap, addToCart, updateCart, toggleFavorite } =
    useCustomerData();

  const [banners, setBanners] = useState(restoredView?.banners ?? []);
  const [categories, setCategories] = useState(restoredView?.categories ?? []);
  const [activeCat, setActiveCat] = useState(restoredView?.activeCat ?? 0);

  const [foods, setFoods] = useState(restoredView?.foods ?? []);
  const [totalFoods, setTotalFoods] = useState(restoredView?.totalFoods ?? 0);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [hasLoadedFoods, setHasLoadedFoods] = useState(
    restoredView?.hasLoadedFoods ?? false,
  );
  const [hasLoadedCategories, setHasLoadedCategories] = useState(
    restoredView?.hasLoadedCategories ?? false,
  );
  const [hasLoadedBanners, setHasLoadedBanners] = useState(
    restoredView?.hasLoadedBanners ?? false,
  );
  const [loadingCategoryId, setLoadingCategoryId] = useState(null);
  const [flyingFoods, setFlyingFoods] = useState([]);
  const [homeHeaderHidden, setHomeHeaderHidden] = useState(false);
  const foodRequestId = useRef(0);
  const categoryLoadRef = useRef(null);
  const categoryLoadTimerRef = useRef(null);
  const categoryLoadIdRef = useRef(0);

  const [search, setSearch] = useState(restoredView?.search ?? "");
  const [searchPlaceholder, setSearchPlaceholder] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(
    restoredView?.debouncedSearch ?? "",
  );

  const [page, setPage] = useState(restoredView?.page ?? 0);

  const pageSize = 10;

  const [greetingName, setGreetingName] = useState(
    () => localStorage.getItem("userFullName") || "Khách",
  );
  const timeGreeting = getTimeGreeting(new Date().getHours());
  const requireLoginAction = useCallback(() => {
    confirmLoginWithModal(navigate);
  }, [navigate]);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    const mobileViewport = window.matchMedia("(max-width: 768px)");

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - previousScrollY;
      const filters = document.querySelector(".customer-home-sticky-filters");

      if (!mobileViewport.matches || currentScrollY < 80) {
        setHomeHeaderHidden(false);
      } else if (scrollDelta > 3 && filters) {
        const filtersTop = filters.getBoundingClientRect().top;
        const stickyTop = Number.parseFloat(
          window.getComputedStyle(filters).top,
        );
        setHomeHeaderHidden(filtersTop <= stickyTop + 1);
      } else if (scrollDelta < -3) {
        setHomeHeaderHidden(false);
      }

      previousScrollY = currentScrollY;
    };

    const handleViewportChange = () => {
      if (!mobileViewport.matches) setHomeHeaderHidden(false);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    mobileViewport.addEventListener("change", handleViewportChange);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      mobileViewport.removeEventListener("change", handleViewportChange);
    };
  }, []);

  useEffect(() => {
    const text = "Tìm món ăn...";
    let index = 0;
    let deleting = false;
    let timeoutId;

    const animatePlaceholder = () => {
      index += deleting ? -1 : 1;
      setSearchPlaceholder(text.slice(0, index));

      if (index === text.length) deleting = true;
      if (index === 0) deleting = false;

      const delay =
        index === text.length ? 900 : index === 0 ? 400 : deleting ? 65 : 105;
      timeoutId = window.setTimeout(animatePlaceholder, delay);
    };

    timeoutId = window.setTimeout(animatePlaceholder, 400);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (restoredView) return;
    const fetchBanners = async () => {
      try {
        const res = await getBanner();

        const mapped = (res.data.data || []).map((b) => ({
          id: b.id,
          title: b.title,
          desc: b.description,
          image: b.imageUrl,
        }));

        setBanners(mapped);
      } catch (err) {
        console.error("Lỗi load banner:", err);
      } finally {
        setHasLoadedBanners(true);
      }
    };

    fetchBanners();
  }, [restoredView]);

  useEffect(() => {
    if (restoredView) return;
    const fetchCategories = async () => {
      try {
        const res = await getCategories();

        const list = res.data?.data?.content || [];

        setCategories([
          { id: 0, name: "Tất cả" },
          ...list.map((c) => ({
            id: c.id,
            name: c.name,
          })),
        ]);
      } catch (err) {
        console.error("Lỗi load categories:", err);
      } finally {
        setHasLoadedCategories(true);
      }
    };

    fetchCategories();
  }, [restoredView]);

  useEffect(() => {
    if (skipInitialSearchDebounce.current) {
      skipInitialSearchDebounce.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (skipInitialFoodsFetch.current) {
      skipInitialFoodsFetch.current = false;
      return;
    }

    const requestId = ++foodRequestId.current;
    const categoryLoad = categoryLoadRef.current;
    window.clearTimeout(categoryLoadTimerRef.current);
    const fetchFoods = async () => {
      setLoadingFoods(true);

      try {
        const params = {
          page,
          size: pageSize,

          ...(activeCat !== 0 && {
            categoryId: activeCat,
          }),

          ...(debouncedSearch && {
            name: debouncedSearch,
          }),
        };

        const res = await getFoods(params);

        const data = res.data?.data;

        const list = data?.content || [];

        const total = data?.totalElements ?? 0;

        const mapped = list.map((f) => ({
          id: f.id,
          name: f.name,
          price: f.price,
          image: f.image || null,
          status: f.status,
          category_id: f.categoryId,
          description: f.description ?? "",
          rating: f.rating,
          soldCount: f.soldCount,
        }));

        if (requestId === foodRequestId.current) {
          setFoods(mapped);
          setTotalFoods(total);
        }
      } catch (err) {
        console.error("Lỗi load foods:", err);

        if (requestId === foodRequestId.current) {
          setFoods([]);
          setTotalFoods(0);
        }
      } finally {
        if (requestId === foodRequestId.current) {
          setLoadingFoods(false);
          setHasLoadedFoods(true);
          if (categoryLoad) {
            const remaining = Math.max(
              0,
              1000 - (Date.now() - categoryLoad.startedAt),
            );
            categoryLoadTimerRef.current = window.setTimeout(() => {
              if (
                requestId === foodRequestId.current &&
                categoryLoadRef.current?.id === categoryLoad.id
              ) {
                categoryLoadRef.current = null;
                setLoadingCategoryId(null);
              }
            }, remaining);
          }
        }
      }
    };

    fetchFoods();
  }, [page, activeCat, debouncedSearch]);

  useEffect(
    () => () => {
      foodRequestId.current += 1;
      window.clearTimeout(categoryLoadTimerRef.current);
    },
    [],
  );

  homeViewRef.current = {
    banners,
    categories,
    activeCat,
    foods,
    totalFoods,
    hasLoadedFoods,
    hasLoadedCategories,
    hasLoadedBanners,
    search,
    debouncedSearch,
    page,
  };

  useEffect(() => {
    cachedHomeView = null;
    return () => {
      const current = homeViewRef.current;
      cachedHomeView =
        current.hasLoadedFoods &&
        current.hasLoadedCategories &&
        current.hasLoadedBanners
          ? {
              ...current,
              scrollY: window.scrollY,
            }
          : null;
    };
  }, []);

  useLayoutEffect(() => {
    if (restoredScrollY.current !== null) {
      window.scrollTo(0, restoredScrollY.current);
    }
  }, []);

  const handleAddToCart = useCallback(
    async (item, event) => {
      if (!isLoggedIn) {
        requireLoginAction();
        return;
      }

      const source = event?.currentTarget?.getBoundingClientRect();
      const success = await addToCart(item, 1);

      if (success) {
        toast.success("Thêm vào giỏ hàng thành công");
        const cartButton = document.querySelector(
          ".header--customer .header-cart-btn",
        );
        const target = cartButton?.getBoundingClientRect();

        if (source && target?.width && target?.height) {
          const startX = source.left + source.width / 2 - 22;
          const startY = source.top + source.height / 2 - 22;
          const id = ++flyingFoodId.current;

          setFlyingFoods((current) => [
            ...current,
            {
              id,
              image: item.image,
              name: item.name,
              startX,
              startY,
              deltaX: target.left + target.width / 2 - (startX + 22),
              deltaY: target.top + target.height / 2 - (startY + 22),
            },
          ]);
        }
      } else {
        toast.error("Thêm vào giỏ hàng thất bại");
      }
    },
    [isLoggedIn, requireLoginAction, addToCart],
  );

  const decCart = useCallback(
    async (item) => {
      const success = await updateCart(item.item_id, -1);

      if (!success) {
        toast.error("Cập nhật giỏ hàng thất bại");
      }
    },
    [updateCart],
  );

  const handleToggleFav = useCallback(
    async (id) => {
      if (!isLoggedIn) {
        requireLoginAction();
        return;
      }

      const wasFavorite = favorites.includes(id);

      const success = await toggleFavorite(id);

      if (success) {
        if (wasFavorite) {
          toast.info("Đã xóa khỏi yêu thích");
        } else {
          toast.success("Đã thêm vào yêu thích");
        }
      } else {
        toast.error("Không thể cập nhật yêu thích");
      }
    },
    [isLoggedIn, requireLoginAction, toggleFavorite, favorites],
  );

  useEffect(() => {
    const sync = () => {
      setGreetingName(localStorage.getItem("userFullName") || "Khách");
    };

    sync();

    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const scrollToMenu = () => {
    const bannerEl = document.querySelector(".customer-hero");

    if (!bannerEl) return;

    const bottom = bannerEl.getBoundingClientRect().bottom + window.scrollY;

    window.scrollTo({
      top: Math.max(0, bottom - 35),
      behavior: "smooth",
    });
  };

  return (
    <div
      className={`customer-home-page ${homeHeaderHidden ? "customer-home-page--header-hidden" : ""}`}
      style={{ background: T.bg }}
    >
      <NotificationPopup isLoggedIn={isLoggedIn} />
      <Banner data={banners} onViewMenu={scrollToMenu} header={<Header />} />

      <div id="customer-menu-header" className="customer-home-header-wrap">
        <UserHeader
          title="Thực đơn"
          description={`${timeGreeting}, ${greetingName} 👋`}
        />
      </div>

      <div className="customer-home-sticky-filters">
        <CustomerMenuFilters
          keyword={search}
          onKeywordChange={setSearch}
          placeholder={searchPlaceholder}
          categories={categories}
          activeCategoryId={activeCat}
          resultsTargetId="customer-menu-section"
          onCategoryChange={(id) => {
            if (id === activeCat) return;
            categoryLoadRef.current = {
              id: ++categoryLoadIdRef.current,
              startedAt: Date.now(),
            };
            setLoadingCategoryId(id);
            setActiveCat(id);
            setPage(0);
          }}
        />
      </div>

      <CustomerLoadingModal open={loadingCategoryId !== null} />

      {flyingFoods.map((food) => (
        <div
          key={food.id}
          className="cart-flying-food"
          style={{
            left: food.startX,
            top: food.startY,
            "--fly-x": `${food.deltaX}px`,
            "--fly-y": `${food.deltaY}px`,
          }}
          aria-hidden="true"
          onAnimationEnd={() =>
            setFlyingFoods((current) =>
              current.filter(({ id }) => id !== food.id),
            )
          }
        >
          <FoodImage
            src={food.image}
            alt={food.name}
            size={44}
            radius={22}
            textSize={22}
          />
        </div>
      ))}

      <div id="customer-menu-section" className="customer-home-content-wrap">
        {loadingFoods ? (
          <div className="customer-loading" style={{ color: T.textSub }}>
            Đang tải...
          </div>
        ) : foods.length === 0 ? (
          <EmptyState title="Không có món" desc="Thử lại nhé" />
        ) : (
          <div className="customer-home-menu-grid">
            {foods.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                isFav={favorites.includes(item.id)}
                inCart={cartMap[item.id] || 0}
                onToggleFav={handleToggleFav}
                onAdd={handleAddToCart}
                onDec={decCart}
                onClick={() => navigate(`/foods/${item.id}`)}
              />
            ))}
          </div>
        )}

        {totalFoods > 0 && (
          <AppPagination
            page={page}
            size={pageSize}
            total={totalFoods}
            onChange={(newPage) => {
              if (newPage === page) return;
              setPage(newPage);
              document
                .getElementById("customer-menu-section")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Home;
