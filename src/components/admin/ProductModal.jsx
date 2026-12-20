import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import axios from "axios";
import {
  ArrowLeft,
  Sparkles,
  Pencil,
  Image as ImageIcon,
  Upload,
  Plus,
  X,
  Loader2,
  CheckCircle2,
  Star,
  Eye,
} from "lucide-react";

const API_URL = "https://e-commerce-api-3wara.vercel.app/products";
const FALLBACK_IMG = "https://placehold.co/600x400/0f172a/38bdf8?text=No+Image";
const MAX_IMAGES = 5;
const CATEGORY_SUGGESTIONS = [
  "electronics",
  "phones",
  "fashion",
  "home",
  "beauty",
  "sports",
];

const productSchema = z.object({
  name: z.string().trim().min(3, "Product name must be at least 3 characters"),
  shortDescription: z
    .string()
    .trim()
    .min(10, "Short description must be at least 10 characters")
    .max(500, "Short description cannot be longer than 500 characters"),
  description: z.string().trim().min(20, "Description must be at least 20 characters"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  discountPrice: z.coerce.number().min(0, "Discount cannot be negative").optional(),
  stock: z.coerce.number().int().min(0, "Stock must be 0 or more"),
  sku: z.string().trim().optional(),
  category: z.string().trim().min(1, "Please select a category"),
  subcategory: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const zodFormResolver = (schema) => async (values) => {
  const result = schema.safeParse(values);
  if (result.success) {
    return { values: result.data, errors: {} };
  }
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field && !errors[field]) {
      errors[field] = { type: issue.code, message: issue.message };
    }
  }
  return { values: {}, errors };
};

function extractImages(product) {
  if (!product) return [];
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images
      .map((img, index) =>
        typeof img === "string"
          ? { key: `remote-${index}`, url: img, publicId: "" }
          : {
              key: `remote-${img?.public_id || index}`,
              url: img?.url || img?.secure_url || "",
              publicId: img?.public_id || "",
            }
      )
      .filter((image) => image.url);
  }
  if (typeof product.image === "string" && product.image) {
    return [{ key: "single-image", url: product.image, publicId: "" }];
  }
  return [];
}

export default function ProductModal({
  mode = "add",
  product = null,
  onBack,
  onEditFromView,
  onSuccess,
}) {
  const isEdit = mode === "edit";
  const isQuick = mode === "quick";
  const isView = mode === "view";

  const [images, setImages] = useState(() => extractImages(product));
  const [activeViewImg, setActiveViewImg] = useState(0);
  const [tags, setTags] = useState(() =>
    Array.isArray(product?.tags) ? product.tags : []
  );
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodFormResolver(productSchema),
    defaultValues: {
      name: product?.name || product?.title || "",
      shortDescription: product?.shortDescription || "",
      description: product?.description || "",
      price: product?.price ?? "",
      discountPrice: product?.discountPrice ?? 0,
      stock: product?.stock ?? product?.quantity ?? 0,
      sku: product?.sku || "",
      category: product?.category || "electronics",
      subcategory: product?.subcategory || "",
      brand: product?.brand || "",
      isFeatured: Boolean(product?.isFeatured ?? product?.featured ?? false),
      isActive: Boolean(product?.isActive ?? true),
    },
  });

  useEffect(() => {
    setImages(extractImages(product));
    setActiveViewImg(0);
    setTags(Array.isArray(product?.tags) ? product.tags : []);
    setServerError("");
    reset({
      name: product?.name || product?.title || "",
      shortDescription: product?.shortDescription || "",
      description: product?.description || "",
      price: product?.price ?? "",
      discountPrice: product?.discountPrice ?? 0,
      stock: product?.stock ?? product?.quantity ?? 0,
      sku: product?.sku || "",
      category: product?.category || "electronics",
      subcategory: product?.subcategory || "",
      brand: product?.brand || "",
      isFeatured: Boolean(product?.isFeatured ?? product?.featured ?? false),
      isActive: Boolean(product?.isActive ?? true),
    });
  }, [product, mode, reset]);

  const handleAddTag = () => {
    const clean = tagInput.trim().toLowerCase();
    if (!clean || tags.includes(clean)) {
      setTagInput("");
      return;
    }
    setTags((prev) => [...prev, clean]);
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setServerError("");
    setImages((prev) =>
      [
        ...prev,
        ...files.map((file, index) => ({
          key: `local-${Date.now()}-${index}-${file.name}`,
          url: URL.createObjectURL(file),
          publicId: "",
          file,
        })),
      ].slice(0, MAX_IMAGES)
    );
    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data) => {
    setServerError("");

    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("adminToken") ||
      localStorage.getItem("accessToken") ||
      "";

    const newFiles = images.filter((image) => image.file).map((image) => image.file);

    if (mode === "add" && newFiles.length === 0) {
      setServerError("Add at least one product image before creating the product.");
      return;
    }

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("shortDescription", data.shortDescription);
    formData.append("description", data.description);
    formData.append("price", String(Number(data.price)));
    formData.append("discountPrice", String(Number(data.discountPrice || 0)));
    formData.append("stock", String(Number(data.stock)));
    if (data.sku) formData.append("sku", data.sku);
    formData.append("category", data.category);
    if (data.subcategory) formData.append("subcategory", data.subcategory);
    if (data.brand) formData.append("brand", data.brand);
    tags.forEach((tag, index) => formData.append(`tags[${index}]`, tag));
    formData.append("featured", String(Boolean(data.isFeatured)));
    formData.append("isActive", String(Boolean(data.isActive)));
    newFiles.forEach((file) => formData.append("images", file));

    const config = {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    };

    setSubmitting(true);
    try {
      if (mode === "add") {
        await axios.post(API_URL, formData, config);
      } else {
        const id = product?._id || product?.id;
        const keptPublicIds = images
          .filter((image) => image.publicId)
          .map((image) => image.publicId);
        const removedImages = (Array.isArray(product?.images) ? product.images : [])
          .map((img) => (typeof img === "string" ? "" : img?.public_id || ""))
          .filter((publicId) => publicId && !keptPublicIds.includes(publicId));

        if (removedImages.length > 0) {
          formData.append("deletedImages", JSON.stringify(removedImages));
        }

        await axios.patch(`${API_URL}/update/${id}`, formData, config);
      }
      if (onSuccess) onSuccess();
      else if (onBack) onBack();
    } catch (err) {
      console.error(err);
      const apiErrors = err.response?.data?.errors;
      setServerError(
        Array.isArray(apiErrors) && apiErrors.length > 0
          ? apiErrors.join(", ")
          : err.response?.data?.message ||
              "Request failed. Make sure you are signed in as Admin and all fields match the API."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isView && product) {
    const viewImages = images.length > 0 ? images.map((image) => image.url) : [FALLBACK_IMG];
    const title = product.name || product.title || "Untitled Product";
    const stock = Number(product.stock ?? product.quantity ?? 0);

    return (
      <div className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 sm:p-6">
        <div className="w-full flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:hover:bg-white/10 dark:border-slate-800 dark:bg-[#0d1629] dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {onEditFromView && (
              <button
                type="button"
                onClick={() => onEditFromView(product)}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-500 hover:bg-violet-400 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Product
              </button>
            )}
          </div>

          <div className="flex items-start  gap-3">
            <Eye className="mt-2.5 size-9.5 rounded-full shrink-0" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Product details overview
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629]">
                <img
                  src={viewImages[activeViewImg]}
                  alt={title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              {viewImages.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {viewImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveViewImg(idx)}
                      className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                        idx === activeViewImg
                          ? "border-cyan-400 ring-2 ring-cyan-400/30"
                          : "border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-500">
                  Overview
                </p>
                <h2 className="text-xl font-bold mt-2">{title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {product.description || product.shortDescription || "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Price
                  </p>
                  <p className="text-2xl font-bold mt-1.5">
                    ${Number(product.price ?? 0).toLocaleString()}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Discount
                  </p>
                  <p className="text-2xl font-bold mt-1.5 text-emerald-600 dark:text-emerald-400">
                    ${Number(product.discountPrice ?? 0).toLocaleString()}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Stock
                  </p>
                  <p
                    className={`text-2xl font-bold mt-1.5 ${
                      stock === 0
                        ? "text-rose-500"
                        : stock <= 5
                        ? "text-amber-500"
                        : "text-emerald-500"
                    }`}
                  >
                    {stock}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    SKU
                  </p>
                  <p className="text-lg font-bold mt-2 tracking-wide">
                    {product.sku || "N/A"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Tags
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {tags.length > 0 ? (
                    tags.map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">No tags</span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Category / Brand
                </p>
                <p className="text-sm font-semibold mt-2">
                  {product.category || "General"}
                  {product.subcategory ? ` • ${product.subcategory}` : ""}
                  {product.brand ? ` • ${product.brand}` : ""}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1629] p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Short Description
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                  {product.shortDescription || "No short description."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950/70 dark:text-white dark:placeholder-slate-500";

  const gallerySection = (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${
            isEdit
              ? "bg-violet-500/10 text-violet-500 dark:text-violet-400"
              : "bg-cyan-500/10 text-cyan-500 dark:text-cyan-400"
          }`}
        >
          <ImageIcon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold">
            {isEdit || isQuick ? "Product Gallery" : "Gallery"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isEdit
              ? "Keep existing images, add new ones, or remove selected assets."
              : "Upload multiple images and preview instantly."}
          </p>
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {images.map((image, idx) => (
            <div
              key={image.key}
              className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900"
            >
              <div className="h-28 w-full overflow-hidden">
                <img
                  src={image.url}
                  alt={`Image ${idx + 1}`}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-3 py-1.5 flex items-center justify-between bg-white dark:bg-slate-900/90">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {image.file ? "New upload" : `Image ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <label
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
          isEdit
            ? "border-slate-300 bg-slate-50/70 hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-violet-500/60"
            : "border-slate-300 bg-slate-50/70 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-cyan-500/60"
        }`}
      >
        <Upload
          className={`w-7 h-7 ${
            isEdit ? "text-violet-500 dark:text-violet-400" : "text-cyan-500 dark:text-cyan-400"
          }`}
        />
        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
          {isEdit ? "Add more images" : "Click to upload images"}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          PNG, JPG, WEBP • up to 5 images
        </p>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
      </label>
    </div>
  );

  const fieldsSection = (
    <div className="flex flex-col gap-4">
      {serverError && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-600 dark:text-rose-300">
          {serverError}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Product Name
        </label>
        <input type="text" placeholder="iPhone 16 Pro" {...register("name")} className={inputClass} />
        {errors.name && <p className="text-xs text-rose-500">{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Short Description
        </label>
        <input
          type="text"
          placeholder="Brief product summary"
          {...register("shortDescription")}
          className={inputClass}
        />
        {errors.shortDescription && (
          <p className="text-xs text-rose-500">{errors.shortDescription.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Description
        </label>
        <textarea
          rows={3}
          placeholder="Full product specifications and details"
          {...register("description")}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950/70 dark:text-white dark:placeholder-slate-500 resize-none"
        />
        {errors.description && (
          <p className="text-xs text-rose-500">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Price ($)
          </label>
          <input type="number" step="0.01" placeholder="0" {...register("price")} className={inputClass} />
          {errors.price && <p className="text-xs text-rose-500">{errors.price.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Discount Price ($)
          </label>
          <input
            type="number"
            step="0.01"
            placeholder="0"
            {...register("discountPrice")}
            className={inputClass}
          />
          {errors.discountPrice && (
            <p className="text-xs text-rose-500">{errors.discountPrice.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Stock
          </label>
          <input type="number" placeholder="0" {...register("stock")} className={inputClass} />
          {errors.stock && <p className="text-xs text-rose-500">{errors.stock.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            SKU
          </label>
          <input type="text" placeholder="e.g. SAM-BUDS-003" {...register("sku")} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Category
          </label>
          <input
            type="text"
            list="product-categories"
            placeholder="e.g. electronics"
            {...register("category")}
            className={inputClass}
          />
          <datalist id="product-categories">
            {CATEGORY_SUGGESTIONS.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          {errors.category && <p className="text-xs text-rose-500">{errors.category.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Subcategory
          </label>
          <input
            type="text"
            placeholder="e.g. smartphones"
            {...register("subcategory")}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Brand</label>
        <input type="text" placeholder="e.g. Samsung" {...register("brand")} className={inputClass} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40 p-4 flex flex-col gap-3">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tags</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Type a tag and press +"
            className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none dark:border-slate-800 dark:bg-slate-950/70 dark:text-white"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center transition cursor-pointer ${
              isEdit
                ? "bg-violet-500 hover:bg-violet-400 text-white"
                : "bg-cyan-500 hover:bg-cyan-400 text-slate-950"
            }`}
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  isEdit
                    ? "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            {...register("isFeatured")}
            className={`w-4 h-4 ${isEdit ? "accent-violet-500" : "accent-cyan-500"}`}
          />
          <Star className="w-3.5 h-3.5 text-amber-500" />
          Featured
        </label>

        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            {...register("isActive")}
            className="w-4 h-4 accent-emerald-500"
          />
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          Active
        </label>
      </div>
    </div>
  );

  if (isQuick) {
    return (
      <div
        onClick={onBack}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-white"
        >
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <h2 className="text-lg font-bold">Edit Product</h2>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto flex flex-col">
            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5">{gallerySection}</div>
              <div className="lg:col-span-7">{fieldsSection}</div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/50 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={onBack}
                className="h-11 px-5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-6 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-xs font-bold text-slate-950 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 sm:p-6">
      <div className="w-full flex flex-col gap-6 ">
        <div className="w-full flex flex-col gap-6 ">
          <div className="bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 relative overflow-hidden">
            <span className="size-30 bg-cyan-500/40 absolute rounded-full z-0 blur-3xl -top-1/9 -right-2"></span>
            <span className="size-30 bg-violet-500/40 absolute rounded-full z-0 blur-3xl -bottom-1/9 -left-2"></span>

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div>
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-2 rounded-4xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:hover:bg-white/10 dark:border-slate-800 dark:bg-[#0d1629] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to products
                  </button>
                </div>

                <div className="flex flex-row items-center gap-6">
                  <div
                    className={`w-16 h-16 shrink-0 rounded-2xl border flex items-center justify-center ${
                      isEdit
                        ? "border-violet-200 bg-violet-100 text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400"
                        : "border-cyan-200 bg-cyan-100 text-cyan-600 dark:border-cyan-500/20 dark:bg-cyan-500/10 dark:text-cyan-400"
                    }`}
                  >
                    {isEdit ? <Pencil className="w-10 h-10" /> : <Sparkles className="w-10 h-10" />}
                  </div>

                  <div>
                    <p
                      className={`text-[11px] font-thick tracking-[0.2em] uppercase ${
                        isEdit ? "text-violet-500 dark:text-violet-400" : "text-cyan-500 dark:text-cyan-400"
                      }`}
                    >
                      {isEdit ? "Edit Product" : "Create Product"}
                    </p>
                    <h1 className="text-4xl font-bold tracking-tight mt-1">
                      {isEdit
                        ? "Update and refine the product entry"
                        : "Launch a polished product entry"}
                    </h1>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
                    {isEdit
                      ? "Review the current product data, add new images, remove existing ones, and save your updates safely."
                      : "Add products with validation, image previews, multi-upload support, and smooth UX."}
                  </p>
                </div>
              </div>

              <div className="lg:self-end rounded-3xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-white/10 px-4 py-3 lg:max-w-xs shrink-0">
                <p
                  className={`font-thick text-base tracking-[0.18em] uppercase ${
                    isEdit ? "text-violet-500 dark:text-violet-400" : "text-cyan-500 dark:text-cyan-400"
                  }`}
                >
                  {isEdit ? "Live" : "Ready"}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {isEdit
                    ? "Connected to the real product update API."
                    : "Create, validate, and save with one click."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-5 bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-5">
            {gallerySection}

            <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/5 p-4 text-sm text-emerald-100 p-4">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Sparkles
                  className={`w-4 h-4 ${
                    isEdit ? "text-emerald-500 dark:text-emerald-400" : "text-cyan-500 dark:text-emerald-400"
                  }`}
                />
                <span>Senior UX</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                {isEdit
                  ? "Edit without losing the existing product story, while still adding fresh media."
                  : "Optimized product creation experience with responsive design and smooth interactions."}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#0d1629] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-5">
            {fieldsSection}

            <div className="flex items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onBack}
                className="h-11 px-5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className={`h-11 px-6 rounded-xl text-xs font-bold flex items-center gap-2 transition disabled:opacity-50 cursor-pointer ${
                  isEdit
                    ? "bg-violet-500 hover:bg-violet-400 text-white shadow-sm shadow-violet-500/20"
                    : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-500/20"
                }`}
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isEdit ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
