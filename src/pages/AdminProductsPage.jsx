import { useState, useReducer, useEffect } from "react";
import axios from "axios";
import {
  Package2,
  Star,
  TrendingUp,
  PackageX,
  Plus,
  SearchIcon,
  SlidersHorizontal,
  Boxes,
  Tag,
  Pencil,
  Trash2,
  CircleDollarSign,
  ChevronRight,
  ChevronLeft,
  Eye,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import ProductModal from "../components/admin/ProductModal";

const API_URL = "https://e-commerce-api-3wara.vercel.app/products";
const FALLBACK_IMG = "https://placehold.co/600x400/0f172a/38bdf8?text=No+Image";
const PAGE_SIZE = 8;
const MAX_PAGES = 20;

const initialState = {
  loading: true,
  products: [],
  error: "",
};

function productsReducer(state, action) {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, loading: true, error: "" };
    case "FETCH_SUCCESS":
      return { loading: false, products: action.payload, error: "" };
    case "FETCH_ERROR":
      return { loading: false, error: action.payload };
    case "DELETE_PRODUCT":
      return {
        ...state,
        products: state.products.filter(
          (item) => (item._id || item.id) !== action.payload
        ),
      };
    default:
      return state;
  }
}

function getProductImages(product) {
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images
      .map((img) => (typeof img === "string" ? img : img?.url || img?.secure_url))
      .filter(Boolean);
  }
  if (typeof product.image === "string" && product.image) {
    return [product.image];
  }
  return [FALLBACK_IMG];
}

function ProductCard({ product, onView, onEdit, onQuickEdit, onDelete, isDeleting }) {
  const images = getProductImages(product);
  const [imgIndex, setImgIndex] = useState(0);

  const title = product.name || product.title || "Untitled Product";
  const price = Number(product.price ?? 0);
  const discountPrice = Number(product.discountPrice ?? 0);
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;
  const stock = Number(product.stock ?? product.quantity ?? 0);
  const tags = Array.isArray(product.tags) ? product.tags : [];

  const handlePrevImg = () => {
    setImgIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImg = () => {
    setImgIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const stockStyle =
    stock === 0
      ? "bg-rose-100/90 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300 dark:border dark:border-rose-500/30"
      : stock <= 5
      ? "bg-amber-100/90 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 dark:border dark:border-amber-500/30"
      : "bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border dark:border-emerald-500/30";

  const stockLabel =
    stock === 0
      ? "Out of Stock"
      : stock <= 5
      ? `${stock} left • Low Stock`
      : `${stock} in stock`;

  return (
    <div className="flex flex-col gap-2 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:shadow-none group">
      <div
        dir="ltr"
        className="relative w-full h-60 rounded-t-3xl overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        <div
          className="flex h-full w-full transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${imgIndex * 100}%)` }}
        >
          {images.map((imgUrl, idx) => (
            <div key={idx} className="w-full h-full shrink-0 overflow-hidden">
              <img
                src={imgUrl}
                alt={`${title} ${idx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
                className="w-full h-full object-cover outline-none border-none group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>

        {(product.isFeatured || product.featured) && (
          <span className="absolute flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900 top-3 left-3 z-10">
            <Star className="size-3" /> Featured
          </span>
        )}

        <span
          className={`absolute rounded-full p-1 px-3 text-xs font-bold bottom-3 right-3 shadow backdrop-blur z-10 ${stockStyle}`}
        >
          {stockLabel}
        </span>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImg}
              className="absolute -translate-y-1/2 top-1/2 left-5 z-10 rounded-full p-1 bg-white/80 text-slate-700 opacity-0 shadow-md backdrop-blur transition group-hover:opacity-100 dark:bg-black/60 dark:text-white cursor-pointer"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              onClick={handleNextImg}
              className="absolute -translate-y-1/2 top-1/2 right-5 z-10 rounded-full p-1 bg-white/80 text-slate-700 opacity-0 shadow-md backdrop-blur transition group-hover:opacity-100 dark:bg-black/60 dark:text-white cursor-pointer"
            >
              <ChevronRight />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImgIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === imgIndex ? "w-4 bg-cyan-400" : "w-1.5 bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 py-1 px-5">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold line-clamp-1">{title}</h2>
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {product.category || "GENERAL"}
            {product.subcategory && (
              <>
                <span className="mx-1">•</span> {product.subcategory}
              </>
            )}
            {product.brand && (
              <>
                <span className="mx-1">•</span> {product.brand}
              </>
            )}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
            {product.shortDescription || product.description || "No description available."}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-end gap-4">
          <span className="flex items-center text-5xl font-bold text-slate-950 dark:text-slate-200">
            <CircleDollarSign className="size-11 mr-1" />
            {hasDiscount ? discountPrice : price}
          </span>
          {hasDiscount && (
            <span className="flex items-center gap-2 pb-2">
              <span className="text-xl font-semibold text-slate-400 line-through dark:text-slate-500">
                ${price}
              </span>
              <span className="flex items-center gap-0.5 rounded-lg bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Tag className="size-3" />
                {discountPercent}% off
              </span>
            </span>
          )}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, i) => (
              <span
                key={i}
                className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="border-t border-slate-100 dark:border-slate-800 py-2 flex flex-wrap justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onView(product)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-cyan-500/40 dark:hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
            >
              <Eye className="size-4" />
              View
            </button>
            <button
              type="button"
              onClick={() => onEdit(product)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-violet-500/40 dark:hover:text-violet-300 flex items-center gap-1 cursor-pointer"
            >
              <Pencil className="size-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onQuickEdit(product)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20 hover:text-amber-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-500/40 dark:hover:text-amber-300 flex items-center gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="size-4" />
              Quick Edit
            </button>
          </div>
          <div>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(product)}
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-400 dark:hover:bg-rose-500/10 flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="size-4" />
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  const [state, dispatch] = useReducer(productsReducer, initialState);
  const [pageMode, setPageMode] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subcategoryFilter, setSubcategoryFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const fetchProducts = async () => {
    dispatch({ type: "FETCH_START" });
    try {
      const collected = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const res = await axios.get(API_URL, {
          params: { page: currentPage, limit: 100 },
        });
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.products || res.data?.data || [];
        collected.push(...list);
        totalPages = Number(res.data?.totalPages || 1);
        currentPage += 1;
      } while (currentPage <= totalPages && currentPage <= MAX_PAGES);

      dispatch({ type: "FETCH_SUCCESS", payload: collected });
    } catch (err) {
      console.error(err);
      dispatch({
        type: "FETCH_ERROR",
        payload: "Failed to load products. Check your connection and try again.",
      });
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, categoryFilter, subcategoryFilter]);

  const handleDelete = async (product) => {
    const id = product._id || product.id;
    const name = product.name || product.title || "this product";
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("adminToken") ||
      localStorage.getItem("accessToken") ||
      "";

    setDeletingId(id);
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      dispatch({ type: "DELETE_PRODUCT", payload: id });
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
          "Failed to delete product. Make sure you are signed in as Admin."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const totalCount = state.products.length;
  const featuredCount = state.products.filter(
    (p) => p.isFeatured || p.featured
  ).length;
  const inStockCount = state.products.filter(
    (p) => Number(p.stock ?? p.quantity ?? 0) > 0
  ).length;
  const outOfStockCount = state.products.filter(
    (p) => Number(p.stock ?? p.quantity ?? 0) === 0
  ).length;

  const filteredProducts = state.products.filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    const name = (p.name || p.title || "").toLowerCase();
    const desc = (p.description || p.shortDescription || "").toLowerCase();
    const brand = (p.brand || "").toLowerCase();
    const cat = (p.category || "").toLowerCase();
    const sub = (p.subcategory || "").toLowerCase();

    const matchesSearch = !q || name.includes(q) || desc.includes(q) || brand.includes(q);
    const matchesCat = !categoryFilter || cat === categoryFilter.toLowerCase();
    const matchesSub =
      !subcategoryFilter.trim() ||
      sub.includes(subcategoryFilter.trim().toLowerCase());

    return matchesSearch && matchesCat && matchesSub;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(pageStart, pageStart + PAGE_SIZE);
  const rangeStart = filteredProducts.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + PAGE_SIZE, filteredProducts.length);

  const goToPage = (nextPage) => {
    setPage(Math.min(Math.max(nextPage, 1), totalPages));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (pageMode === "add" || pageMode === "edit" || pageMode === "view") {
    return (
      <ProductModal
        mode={pageMode}
        product={selectedProduct}
        onBack={() => {
          setPageMode(null);
          setSelectedProduct(null);
        }}
        onEditFromView={(p) => {
          setSelectedProduct(p);
          setPageMode("edit");
        }}
        onSuccess={() => {
          setPageMode(null);
          setSelectedProduct(null);
          fetchProducts();
        }}
      />
    );
  }

  return (
    <div className="w-full min-h-screen p-6 bg-slate-50 dark:bg-slate-950">
      <div className="w-full flex flex-col gap-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 rounded-xl">
        <div className="relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl py-12 px-9 gap-4">
          <span className="size-40 bg-cyan-500/40 absolute rounded-full blur-3xl -top-1/4 -right-5 pointer-events-none"></span>
          <span className="size-40 bg-violet-500/40 absolute rounded-full blur-3xl -bottom-1/4 -left-5 pointer-events-none"></span>
          <div className="relative z-10 flex items-center gap-4">
            <div className="flex size-20 items-center justify-center rounded-2xl border border-cyan-200 bg-cyan-100 text-cyan-500 dark:border-cyan-500/20 dark:bg-cyan-500/10">
              <Package2 className="size-15" />
            </div>
            <div className="flex flex-col ">
              <p className="text-[16px] font-semibold tracking-[0.2em] uppercase text-cyan-500">
                Product Dashboard
              </p>
              <h1 className="text-5xl font-bold tracking-tight">Products</h1>
            </div>
          </div>

          <button
            className="relative z-10 group flex md:w-fit w-full items-center justify-center gap-2 rounded-2xl border border-cyan-300 bg-cyan-500 px-6 py-3.5 text-lg font-bold tracking-wide text-white shadow-md shadow-cyan-200 transition hover:bg-cyan-400 hover:shadow-cyan-300 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300 dark:shadow-none dark:hover:border-cyan-400/50 dark:hover:bg-cyan-500/20 dark:hover:text-cyan-200 cursor-pointer"
            onClick={() => {
              setSelectedProduct(null);
              setPageMode("add");
            }}
            type="button"
          >
            <Plus className="size-6 group-hover:rotate-360 transition duration-300 ease-in-out" />
            Add Product
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
              <Package2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-2xl font-bold">{state.loading ? "..." : totalCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4" />
            </div>
            <div>
              <p className="text-2xl font-bold">{state.loading ? "..." : featuredCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Featured</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <p className="text-2xl font-bold">{state.loading ? "..." : inStockCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">In Stock</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <PackageX className="w-4 h-4" />
            </div>
            <div>
              <p className="text-2xl font-bold">{state.loading ? "..." : outOfStockCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Out of Stock</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="w-full flex flex-col sm:flex-row justify-between gap-4">
            <div className="relative w-full">
              <SearchIcon className="w-4 h-4 absolute top-[17px] left-[20px] text-slate-400 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Products..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-500/60 dark:focus:ring-cyan-500/10"
              />
            </div>

            <div className="sm:w-fit w-full flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`flex items-center justify-center gap-2 h-12 rounded-xl border px-5 text-sm outline-none transition duration-200 ease-in-out cursor-pointer ${
                  showFilters
                    ? "border-cyan-400 bg-cyan-50 text-cyan-600 dark:border-cyan-500/60 dark:bg-cyan-500/20 dark:text-cyan-400"
                    : "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>

              <button
                type="button"
                className="flex items-center justify-center gap-2 h-12 bg-cyan-500 px-6 text-sm font-bold text-white shadow-sm shadow-cyan-200 transition hover:bg-cyan-400 dark:shadow-none rounded-xl cursor-pointer"
              >
                <SearchIcon className="w-4 h-4" />
                Search
              </button>
            </div>
          </div>

          <div
            className={`grid transition-all duration-300 ease-in-out ${
              showFilters
                ? "grid-rows-[1fr] opacity-100 mt-4"
                : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="w-full flex flex-col sm:flex-row justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 px-0.5 pb-1">
                <div className="flex flex-col w-full gap-2">
                  <label className="relative text-xs text-slate-500 flex items-center gap-2">
                    <Boxes className="size-4" />
                    <span className="text-xs uppercase font-bold">category</span>
                  </label>
                  <div className="w-full">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="dark:bg-slate-800 dark:scheme-dark w-full h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:text-white dark:focus:border-cyan-500/60 dark:focus:ring-cyan-500/10 cursor-pointer"
                    >
                      <option value="">All Categories</option>
                      <option value="electronics">Electronics</option>
                      <option value="phones">Phones</option>
                      <option value="fashion">Fashion</option>
                      <option value="home">Home</option>
                      <option value="beauty">Beauty</option>
                      <option value="sports">Sports</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col w-full gap-2">
                  <label className="relative text-xs text-slate-500 flex items-center gap-2">
                    <Tag className="size-4" />
                    <span className="text-xs uppercase font-bold">subcategory</span>
                  </label>
                  <div className="w-full">
                    <input
                      type="text"
                      value={subcategoryFilter}
                      onChange={(e) => setSubcategoryFilter(e.target.value)}
                      placeholder="e.g. smartphones"
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-500/60 dark:focus:ring-cyan-500/10"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {state.loading ? (
          <div className="w-full flex flex-col gap-6 py-6">
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <div className="relative flex items-center justify-center w-20 h-20">
                <span className="absolute inset-0 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500 shadow-lg shadow-cyan-500/20 animate-pulse">
                  <Package2 className="w-7 h-7" />
                </div>
              </div>

              <div className="text-center">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Koda Dashboard
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Loading products...
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-cyan-300 animate-bounce" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-6 animate-pulse flex flex-col gap-3">
              <div className="h-4 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-72 rounded-lg bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5 flex flex-col gap-3 animate-pulse"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        ) : state.error ? (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-8 text-center flex flex-col items-center gap-3">
            <AlertCircle className="w-8 h-8 text-rose-500" />
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-300">
              {state.error}
            </p>
            <button
              type="button"
              onClick={fetchProducts}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-12 text-center flex flex-col items-center gap-2">
            <Package2 className="w-10 h-10 text-slate-400" />
            <p className="text-base font-bold">No products found</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try changing your search or filters, or add a new product.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {visibleProducts.map((product) => {
              const id = product._id || product.id;
              return (
                <ProductCard
                  key={id}
                  product={product}
                  isDeleting={deletingId === id}
                  onView={(p) => {
                    setSelectedProduct(p);
                    setPageMode("view");
                  }}
                  onEdit={(p) => {
                    setSelectedProduct(p);
                    setPageMode("edit");
                  }}
                  onQuickEdit={(p) => {
                    setSelectedProduct(p);
                    setPageMode("quick");
                  }}
                  onDelete={handleDelete}
                />
              );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0d1629]">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Showing {rangeStart}-{rangeEnd} of {filteredProducts.length} products
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-cyan-300 hover:text-cyan-600 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-cyan-500/40 dark:hover:text-cyan-300 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="size-4" />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => goToPage(pageNumber)}
                    className={`flex size-9 items-center justify-center rounded-xl border text-xs font-bold transition cursor-pointer ${
                      pageNumber === currentPage
                        ? "border-cyan-400 bg-cyan-500 text-white dark:border-cyan-500/60 dark:bg-cyan-500/20 dark:text-cyan-300"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-cyan-300 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-cyan-500/40 dark:hover:text-cyan-300"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-cyan-300 hover:text-cyan-600 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-cyan-500/40 dark:hover:text-cyan-300 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {pageMode === "quick" && (
        <ProductModal
          mode="quick"
          product={selectedProduct}
          onBack={() => {
            setPageMode(null);
            setSelectedProduct(null);
          }}
          onSuccess={() => {
            setPageMode(null);
            setSelectedProduct(null);
            fetchProducts();
          }}
        />
      )}
    </div>
  );
}
