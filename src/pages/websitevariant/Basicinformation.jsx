import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import Select from "react-select";
import { Country, State, City } from "country-state-city";
import toast from "react-hot-toast";
import { Transition } from "@headlessui/react";
import { MagnifyingGlassIcon, CheckIcon } from "@heroicons/react/24/outline";
import { Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

import { BasicInformationSchema } from "./schema";
import apiHelper from "../../utils/apiHelper";
import { Combobox } from "@headlessui/react";

const tractorStatusOptions = [
  { label: "Available", value: "available" },
  { label: "Sold", value: "sold" },
  { label: "Pending", value: "pending" },
  { label: "In Transit", value: "in_transit" },
];

const colorOptions = [
  { label: "Red", value: "red" },
  { label: "Blue", value: "blue" },
  { label: "Green", value: "green" },
  { label: "Orange", value: "orange" },
  { label: "Black", value: "black" },
  { label: "White", value: "white" },
];

const stockStatusOptions = [
  { label: "In Stock", value: "in_stock" },
  { label: "Out of Stock", value: "out_of_stock" },
  { label: "Limited Stock", value: "limited_stock" },
  { label: "Pre-order", value: "pre_order" },
];

const dealerOptions = [
  { label: "Dealer 1", value: "dealer1" },
  { label: "Dealer 2", value: "dealer2" },
  { label: "Dealer 3", value: "dealer3" },
];
const driveTypeOptions = [
  { label: "2WD", value: "2wd" },
  { label: "4WD", value: "4wd" },
];
// Light styling for react-select - matches vendor profile theme
const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: "0.75rem",
    borderColor: state.isFocused ? "#16a34a" : "#e5e7eb",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(22,163,74,0.2)" : "none",
    minHeight: "46px",
    backgroundColor: "white",
    "&:hover": { borderColor: "#16a34a" },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.75rem",
    overflow: "hidden",
    boxShadow:
      "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)",
    backgroundColor: "white",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#16a34a"
      : state.isFocused
      ? "#f0fdf4"
      : "white",
    color: state.isSelected ? "white" : "#111827",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#16a34a",
    },
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "#f0fdf4",
    borderRadius: "0.5rem",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "#16a34a",
    fontWeight: "500",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "#16a34a",
    "&:hover": {
      backgroundColor: "#dcfce7",
      color: "#16a34a",
    },
  }),
};

// Custom Input Component - matches vendor profile theme
const Input = ({
  label,
  error,
  description,
  className = "",
  icon: Icon,
  ...props
}) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        )}
        <input
          {...props}
          className={`w-full ${
            Icon ? "pl-10" : "px-4"
          } pr-4 py-3 text-sm border rounded-xl bg-white outline-none transition-all focus:ring-2 focus:ring-green-600 focus:border-green-600 ${
            error ? "border-red-300 bg-red-50" : "border-gray-200"
          } ${props.disabled ? "bg-gray-50 cursor-not-allowed" : ""}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {description && !error && (
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
};

// Custom Textarea Component - matches vendor profile theme
const Textarea = ({
  label,
  error,
  description,
  className = "",
  icon: Icon,
  ...props
}) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        )}
        <textarea
          {...props}
          className={`w-full ${
            Icon ? "pl-10" : "px-4"
          } pr-4 py-3 text-sm border rounded-xl bg-white outline-none transition-all focus:ring-2 focus:ring-green-600 focus:border-green-600 ${
            error ? "border-red-300 bg-red-50" : "border-gray-200"
          } ${props.disabled ? "bg-gray-50 cursor-not-allowed" : ""}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {description && !error && (
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
};

// Custom Button Component - matches vendor profile theme
const Button = ({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) => {
  const baseStyles =
    "px-6 py-3 rounded-xl text-sm font-semibold transition-all";
  const variants = {
    primary: "bg-green-600 text-white hover:bg-green-700 shadow-md",
    outlined: "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50",
  };

  return (
    <button
      type={type}
      className={`${baseStyles} ${
        variants[variant] || variants.primary
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const CustomListbox = ({
  data,
  value,
  onChange,
  displayField,
  placeholder,
  label,
  error,
}) => {
  const [query, setQuery] = useState("");
  const buttonRef = useRef(null);

  const filteredData =
    query === ""
      ? data
      : data?.filter((item) =>
          (item[displayField] || item.label || "")
            .toLowerCase()
            .includes(query.toLowerCase()),
        );

  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <Combobox
        value={value}
        onChange={(option) => {
          onChange(option);
          setQuery("");
        }}
      >
        <div className="relative">
          <div className="relative">
            <Combobox.Input
              className={`w-full cursor-default rounded-xl border bg-white py-3 pl-10 pr-4 text-left text-sm text-gray-900 outline-none transition-all focus:ring-2 focus:ring-green-600 focus:border-green-600 ${
                error ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
              displayValue={(item) => (item ? item[displayField] : "")}
              placeholder={placeholder}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => buttonRef.current?.click()}
            />
            <Combobox.Button
              ref={buttonRef}
              className="absolute inset-y-0 left-0 flex items-center pl-3"
            >
              <MagnifyingGlassIcon
                className="h-4 w-4 text-gray-400"
                aria-hidden="true"
              />
            </Combobox.Button>
          </div>

          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
            afterLeave={() => setQuery("")}
          >
            <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl bg-white py-1 text-sm shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
              {filteredData?.length ? (
                filteredData.map((item) => (
                  <Combobox.Option
                    key={item.id || item.value}
                    className={({ active }) =>
                      `relative cursor-default select-none py-2 pl-10 pr-4 ${
                        active ? "bg-green-100 text-green-900" : "text-gray-900"
                      }`
                    }
                    value={item}
                  >
                    {({ selected }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? "font-medium" : "font-normal"
                          }`}
                        >
                          {item[displayField] || item.label}
                        </span>
                        {selected && (
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-green-600">
                            <CheckIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                      </>
                    )}
                  </Combobox.Option>
                ))
              ) : (
                <div className="px-4 py-2 text-sm text-gray-400">
                  No results found
                </div>
              )}
            </Combobox.Options>
          </Transition>
        </div>
      </Combobox>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

// Custom DatePicker Component - matches vendor profile theme

const DatePicker = ({
  value, // Date object or null
  onChange, // (date: Date | null) => void
  label,
  error,
  placeholder = "Select date...",
}) => {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value || new Date());
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (value) setViewDate(value);
  }, [value]);

  const formatDisplay = (date) => {
    if (!date) return "";
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const handleSelectDay = (day) => {
    const newDate = new Date(year, month, day);
    onChange(newDate);
    setOpen(false);
  };

  const goPrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const goNextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const weeks = [];
  let day = 1 - firstDayOfMonth;
  while (day <= daysInMonth) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(day > 0 && day <= daysInMonth ? day : null);
      day++;
    }
    weeks.push(week);
  }

  return (
    <div ref={wrapperRef} className="relative">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`relative w-full text-left rounded-xl border bg-white py-3 pl-10 pr-4 text-sm outline-none transition-all focus:ring-2 focus:ring-green-600 focus:border-green-600 ${
          error ? "border-red-300 bg-red-50" : "border-gray-200"
        }`}
      >
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <span className={value ? "text-gray-900" : "text-gray-400"}>
          {value ? formatDisplay(value) : placeholder}
        </span>
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-72 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={goPrevMonth}
              className="p-1.5 rounded-lg hover:bg-green-50 text-gray-500 hover:text-green-600 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-gray-900">
              {viewDate.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              className="p-1.5 rounded-lg hover:bg-green-50 text-gray-500 hover:text-green-600 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <div
                key={d}
                className="text-center text-[11px] font-medium text-gray-400 py-1"
              >
                {d}
              </div>
            ))}
          </div>

          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1">
              {week.map((d, di) => {
                const thisDate = d ? new Date(year, month, d) : null;
                const selected = isSameDay(thisDate, value);
                return (
                  <button
                    type="button"
                    key={di}
                    disabled={!d}
                    onClick={() => d && handleSelectDay(d)}
                    className={`h-8 w-8 rounded-lg text-sm transition-colors ${
                      !d
                        ? "invisible"
                        : selected
                        ? "bg-green-600 text-white font-medium"
                        : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          ))}

          <button
            type="button"
            onClick={() => {
              onChange(null);
              setOpen(false);
            }}
            className="mt-3 text-xs text-gray-500 hover:text-red-500 transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

export default function BasicInformation({
  setCurrentStep,
  step,
  onComplete,
  onProductSaved,
  productData,
  isEdit,
  entry, // ✅ { mode: "manual" | "auto", sourceId } — parent (WebsiteVariant) se aata hai
}) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(BasicInformationSchema),
    defaultValues: {},
  });

  const [country, setCountry] = useState("");
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [modelYears, setModelYears] = useState([]);
  const [variants, setVariants] = useState([]);
  const [highlightCount, setHighlightCount] = useState(5);

  const showCustomColorInput = watch("showCustomColor");
  const categoryId = watch("categoryId");
  const brandId = watch("brandId");
  const modelId = watch("modelId");
  const modelYearId = watch("modelYearId");
  const selectedStates = watch("availableStates") || [];

  // ✅ FIX: pehle yahan `useState("manual")` hardcoded tha, isliye Auto select
  // karne par bhi source ka data server par copy nahi hota tha (sirf basic info
  // wala blank record banta tha). Ab Entry Type step ka selection use hota hai.
  // Edit mode me hamesha manual (update flow) maano.
  const mode = isEdit ? "manual" : entry?.mode || "manual"; // "manual" | "auto"
  const selectedSourceId = isEdit ? null : entry?.sourceId ?? null;

  const filteredBrands = brands.filter(
    (item) => Number(item.categoryId) === Number(categoryId),
  );
  const filteredModels = models.filter(
    (item) => Number(item.brandId) === Number(brandId),
  );
  const filteredModelYears = modelYears.filter(
    (item) => Number(item.modelId) === Number(modelId),
  );
  const filteredVariants = variants.filter(
    (item) => Number(item.modelYearId) === Number(modelYearId),
  );

  useEffect(() => {
    loadMasters();
  }, []);

  const loadMasters = async () => {
    try {
      const [categoryRes, brandRes, modelRes, modelYearRes, variantRes] =
        await Promise.all([
          apiHelper.get("/vendor-web/master/categories"),
          apiHelper.get("/vendor-web/master/brands"),
          apiHelper.get("/vendor-web/master/models"),
          apiHelper.get("/vendor-web/master/model-years"),
          apiHelper.get("/vendor-web/master/variants"),
        ]);

      setCategories(categoryRes.data || categoryRes);
      setBrands(brandRes.data || brandRes);
      setModels(modelRes.data || modelRes);
      setModelYears(modelYearRes.data || modelYearRes);
      setVariants(variantRes.data || variantRes);
    } catch (error) {
      console.error(error);
    }
  };

  // productData ki presence par form refill hota hai (edit, auto-fill, ya
  // create-flow me Previous dabake wapas aane par).
  useEffect(() => {
    if (!productData) return;

    setCountry(productData.country || "");

    reset({
      categoryId: productData.categoryId,
      brandId: productData.brandId,
      modelId: productData.modelId,
      modelYearId: productData.modelYearId,
      variantId: productData.variantId,

      variantCode: productData.variantCode,
      productName: productData.productName,
      productCode: productData.productCode,
      skuCode: productData.skuCode,

      launchYear: productData.launchYear
        ? productData.launchYear.split("T")[0]
        : "",

      country: productData.country,
      tractorStatus: productData.tractorStatus,
      driveType: productData.driveType,
      shortDescription: productData.shortDescription,

      seoTitle: productData.seoTitle,
      seoUrl: productData.seoUrl,
      metaDescription: productData.metaDescription,
      keywords: productData.keywords,

      highlights: {
        highlight1: productData.highlight1,
        highlight2: productData.highlight2,
        highlight3: productData.highlight3,
        highlight4: productData.highlight4,
        highlight5: productData.highlight5,
      },

      colors: {
        red: productData.redColor,
        blue: productData.blueColor,
        green: productData.greenColor,
        orange: productData.orangeColor,
        black: productData.blackColor,
        white: productData.whiteColor,
        custom: productData.customColor,
      },

      customColorName: productData.customColorName,
      customColorCode: productData.customColorCode,

      availableStates: productData.availableStates || [],
      availableDistricts: productData.availableDistricts || [],
      dealerName: productData.dealerName,
      dealerMobile: productData.dealerMobile,
      dealerEmail: productData.dealerEmail,
      dealerGstNo: productData.dealerGstNo,
      dealerAddress: productData.dealerAddress,

      stockStatus: productData.stockStatus,
      isUpcoming: productData.isUpcoming,
    });

    setValue("showCustomColor", productData.customColor);
  }, [productData, reset]);

  const countryOptions = Country.getAllCountries().map((c) => ({
    value: c.isoCode,
    label: c.name,
  }));
  const stateOptions = State.getStatesOfCountry(country).map((s) => ({
    value: s.isoCode,
    label: s.name,
  }));
  const cityOptions = selectedStates.flatMap((stateCode) =>
    City.getCitiesOfState(country, stateCode).map((c) => ({
      value: c.name,
      label: c.name,
    })),
  );

  const formatLocalDate = (date) => {
    if (!date) return "";
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };
  const parseLocalDate = (dateStr) =>
    dateStr ? new Date(dateStr + "T00:00:00") : undefined;

  const onSubmit = async (data) => {
    try {
      const payload = {
        categoryId: data.categoryId ? Number(data.categoryId) : null,
        brandId: data.brandId ? Number(data.brandId) : null,
        modelId: data.modelId ? Number(data.modelId) : null,
        modelYearId: data.modelYearId ? Number(data.modelYearId) : null,
        variantId: data.variantId ? Number(data.variantId) : null,
        variantCode: data.variantCode,
        productName: data.productName,
        productCode: data.productCode,
        skuCode: data.skuCode,
        launchYear: data.launchYear
          ? new Date(data.launchYear).toISOString()
          : null,
        country: data.country,
        tractorStatus: data.tractorStatus,
        driveType: data.driveType,
        shortDescription: data.shortDescription,
        highlight1: data.highlights?.highlight1,
        highlight2: data.highlights?.highlight2,
        highlight3: data.highlights?.highlight3,
        highlight4: data.highlights?.highlight4,
        highlight5: data.highlights?.highlight5,
        redColor: Boolean(data.colors?.red),
        blueColor: Boolean(data.colors?.blue),
        greenColor: Boolean(data.colors?.green),
        orangeColor: Boolean(data.colors?.orange),
        blackColor: Boolean(data.colors?.black),
        whiteColor: Boolean(data.colors?.white),
        customColor: Boolean(data.colors?.custom),
        customColorName: data.customColorName,
        customColorCode: data.customColorCode,
        availableStates: data.availableStates,
        availableDistricts: data.availableDistricts,
        dealerName: data.dealerName,
        dealerMobile: data.dealerMobile,
        dealerEmail: data.dealerEmail,
        dealerGstNo: data.dealerGstNo,
        dealerAddress: data.dealerAddress,
        stockStatus: data.stockStatus,
        seoTitle: data.seoTitle,
        seoUrl: data.seoUrl,
        metaDescription: data.metaDescription,
        keywords: data.keywords,
        isUpcoming: Boolean(data.isUpcoming),
        currentStep: 0,
      };

      // Create ke time: Auto me source ka poora data + entryMode + clonedFromId
      // (productData = handleAutoFill se aaya source copy, id etc. already hata hua)
      const buildCreatePayload = () => {
        const base = {
          ...(mode === "auto" ? productData : {}),
          ...payload,
          entryMode: mode === "auto" ? "AUTO" : "MANUAL",
          clonedFromId: mode === "auto" ? selectedSourceId : null,
        };
        ["id", "category", "brand", "model", "variant", "modelYear"].forEach(
          (k) => delete base[k],
        );
        return base;
      };

      let res;
      // Auto me stale localStorage id use nahi karna
      const existingProductId =
        productData?.id ||
        (mode === "manual" ? localStorage.getItem("vendorProductId") : null);

      if (existingProductId) {
        try {
          res = await apiHelper.put(
            `/vendor-web/website-variant/${existingProductId}`,
            payload,
          );
        } catch (err) {
          // Stale/deleted record: fresh create
          if (err?.response?.status === 404) {
            res = await apiHelper.post(
              "/vendor-web/website-variant",
              buildCreatePayload(),
            );
            localStorage.setItem("vendorProductId", res.data.id.toString());
          } else {
            throw err;
          }
        }
      } else {
        res = await apiHelper.post(
          "/vendor-web/website-variant",
          buildCreatePayload(),
        );
        localStorage.setItem("vendorProductId", res.data.id.toString());
      }

      toast.success("Basic information saved!");

      onProductSaved?.({
        ...payload,
        id: res?.data?.id || existingProductId,
      });

      if (onComplete) {
        onComplete(step);
      }

      setCurrentStep(step + 1);
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save basic information. Please try again.",
      );
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 py-8 md:py-12 lg:py-16">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
          <p className="text-sm text-gray-500 mt-1">
            Fill in the details below to list your product
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
            <div className="p-6 md:p-8 lg:p-10 space-y-10">
              {/* Category, Brand, Model, Model Year */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">
                  Product Classification
                </h2>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                  <div className="flex items-center gap-3 mt-2">
                    <input
                      type="checkbox"
                      id="isUpcoming"
                      {...register("isUpcoming")}
                      className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-600"
                    />

                    <label
                      htmlFor="isUpcoming"
                      className="text-sm font-medium text-gray-700 cursor-pointer"
                    >
                      Upcoming Tractors
                    </label>
                  </div>
                  <Controller
                    name="categoryId"
                    control={control}
                    render={({ field }) => (
                      <CustomListbox
                        data={categories}
                        value={
                          categories.find((c) => c.id === field.value) || null
                        }
                        onChange={(option) => {
                          field.onChange(option.id);
                          setValue("brandId", "");
                          setValue("modelId", "");
                          setValue("modelYearId", "");
                          setValue("variantId", "");
                          setValue("variantCode", "");
                        }}
                        displayField="categoryName"
                        placeholder="Select Category"
                        label="Select Category"
                        error={errors?.categoryId?.message}
                      />
                    )}
                  />

                  <Controller
                    name="brandId"
                    control={control}
                    render={({ field }) => (
                      <CustomListbox
                        data={filteredBrands}
                        value={
                          filteredBrands.find((b) => b.id === field.value) ||
                          null
                        }
                        onChange={(option) => {
                          field.onChange(option.id);
                          setValue("modelId", "");
                          setValue("modelYearId", "");
                          setValue("variantId", "");
                          setValue("variantCode", "");
                        }}
                        displayField="brandName"
                        placeholder="Select Brand"
                        label="Select Brand"
                        error={errors?.brandId?.message}
                      />
                    )}
                  />

                  <Controller
                    name="modelId"
                    control={control}
                    render={({ field }) => (
                      <CustomListbox
                        data={filteredModels}
                        value={
                          filteredModels.find((m) => m.id === field.value) ||
                          null
                        }
                        onChange={(option) => {
                          field.onChange(option.id);
                          setValue("modelYearId", "");
                          setValue("variantId", "");
                          setValue("variantCode", "");
                        }}
                        displayField="modelName"
                        placeholder="Select Model"
                        label="Select Model"
                        error={errors?.modelId?.message}
                      />
                    )}
                  />

                  <Controller
                    name="modelYearId"
                    control={control}
                    render={({ field }) => (
                      <CustomListbox
                        data={filteredModelYears}
                        value={
                          filteredModelYears.find(
                            (y) => y.id === field.value,
                          ) || null
                        }
                        onChange={(option) => {
                          field.onChange(option.id);
                          setValue("variantId", "");
                          setValue("variantCode", "");
                        }}
                        displayField="modelYear"
                        placeholder="Select Model Year"
                        label="Select Model Year"
                        error={errors?.modelYearId?.message}
                      />
                    )}
                  />
                </div>
              </div>

              {/* Variant, Variant Code, Launch Year, Product Name */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">
                  Product Details
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Controller
                    name="variantId"
                    control={control}
                    render={({ field }) => (
                      <CustomListbox
                        data={filteredVariants}
                        value={
                          filteredVariants.find((v) => v.id === field.value) ||
                          null
                        }
                        onChange={(option) => {
                          field.onChange(option.id);
                          setValue("variantCode", option.variantCode || "");
                        }}
                        displayField="variantName"
                        placeholder="Select Variant"
                        label="Select Variant"
                        error={errors?.variantId?.message}
                      />
                    )}
                  />

                  <Input
                    {...register("variantCode")}
                    label="Variant Code"
                    placeholder="Variant Code"
                    disabled
                  />

                  <Controller
                    name="launchYear"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        value={
                          field.value ? parseLocalDate(field.value) : undefined
                        }
                        onChange={(dates) =>
                          field.onChange(dates ? formatLocalDate(dates) : null)
                        }
                        label="Launch Year"
                        error={errors?.launchYear?.message}
                        placeholder="Select launch date..."
                      />
                    )}
                  />

                  <Input
                    {...register("productName")}
                    label="Website Display Product Name"
                    placeholder="Enter product Name"
                    error={errors?.productName?.message}
                  />
                </div>
              </div>

              {/* Product Code, SKU Code, Tractor Status */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Input
                  {...register("productCode")}
                  label="Product Code"
                  placeholder="Enter product Code"
                  error={errors?.productCode?.message}
                />
                <Input
                  {...register("skuCode")}
                  label="SKU Code"
                  placeholder="Enter SKU code"
                  error={errors?.skuCode?.message}
                />

                <Controller
                  name="tractorStatus"
                  control={control}
                  render={({ field }) => (
                    <CustomListbox
                      data={tractorStatusOptions}
                      value={
                        tractorStatusOptions.find(
                          (o) => o.value === field.value,
                        ) || null
                      }
                      onChange={(option) => field.onChange(option?.value)}
                      displayField="label"
                      placeholder="Select Status"
                      label="Tractor Status"
                      error={errors?.tractorStatus?.message}
                    />
                  )}
                />
                <Controller
                  name="driveType"
                  control={control}
                  render={({ field }) => (
                    <CustomListbox
                      data={driveTypeOptions}
                      value={
                        driveTypeOptions.find(
                          (item) => item.value === field.value,
                        ) || null
                      }
                      onChange={(option) => field.onChange(option?.value)}
                      displayField="label"
                      placeholder="Select Drive Type"
                      label="Drive Type"
                      error={errors?.driveType?.message}
                    />
                  )}
                />
              </div>

              {/* Short Description */}
              <div>
                <Textarea
                  {...register("shortDescription")}
                  label="Short Description"
                  placeholder="Write short description about this tractor (Max 200 characters)"
                  maxLength={200}
                  rows={3}
                  description="Max 200 characters"
                  error={errors?.shortDescription?.message}
                />
              </div>

              {/* Key Highlights */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Key Highlights
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  Add key highlights about this tractor
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                  {Array.from({ length: highlightCount }, (_, index) => (
                    <Input
                      key={index}
                      {...register(`highlights.highlight${index + 1}`)}
                      label={`Highlight ${index + 1}`}
                      placeholder="Enter highlight"
                    />
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outlined"
                  className="mt-4"
                  onClick={() => setHighlightCount((prev) => prev + 1)}
                >
                  + Add Another Highlight
                </Button>
              </div>

              {/* Available Colors */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Available Colors
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  Select available colors for this tractor
                </p>

                <div className="flex flex-wrap gap-4">
                  {colorOptions.map((color) => (
                    <label
                      key={color.value}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        {...register(`colors.${color.value}`)}
                        className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-2 focus:ring-green-600"
                      />
                      <span
                        className="h-6 w-6 rounded-full border border-gray-200"
                        style={{ backgroundColor: color.value }}
                      />
                      <span className="text-sm text-gray-700">
                        {color.label}
                      </span>
                    </label>
                  ))}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register("colors.custom")}
                      onChange={(e) => {
                        setValue("showCustomColor", e.target.checked);
                        register("colors.custom").onChange(e);
                      }}
                      className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-2 focus:ring-green-600"
                    />
                    <span className="text-sm text-gray-700">Custom</span>
                  </label>
                </div>

                {showCustomColorInput && (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <Input
                      {...register("customColorName")}
                      label="Custom Color Name"
                      placeholder="Enter custom color name"
                      error={errors?.customColorName?.message}
                    />
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        Custom Color
                      </label>
                      <input
                        type="color"
                        {...register("customColorCode")}
                        className="h-12 w-24 cursor-pointer rounded-xl border border-gray-200 p-1"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Dealer Availability */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Dealer Availability
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  Select where this tractor is available
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Country
                    </label>
                    <Controller
                      name="country"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={countryOptions}
                          styles={selectStyles}
                          placeholder="Search Country"
                          value={
                            countryOptions.find(
                              (o) => o.value === field.value,
                            ) || null
                          }
                          onChange={(selected) => {
                            field.onChange(selected?.value || "");
                            setCountry(selected?.value || "");
                          }}
                        />
                      )}
                    />
                    {errors.country && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.country.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Available States <span className="text-red-500">*</span>
                    </label>
                    <Controller
                      name="availableStates"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={stateOptions}
                          isMulti
                          styles={selectStyles}
                          placeholder="Search State"
                          isDisabled={!country}
                          value={stateOptions.filter((o) =>
                            field.value?.includes(o.value),
                          )}
                          onChange={(selected) =>
                            field.onChange(selected?.map((s) => s.value) || [])
                          }
                        />
                      )}
                    />
                    {errors?.availableStates && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.availableStates.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Available Districts{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Controller
                      name="availableDistricts"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={cityOptions}
                          isMulti
                          styles={selectStyles}
                          placeholder="Search District"
                          isDisabled={!selectedStates.length}
                          value={cityOptions.filter((o) =>
                            field.value?.includes(o.value),
                          )}
                          onChange={(selected) =>
                            field.onChange(selected?.map((s) => s.value) || [])
                          }
                        />
                      )}
                    />
                    {errors?.availableDistricts && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.availableDistricts.message}
                      </p>
                    )}
                  </div>

                  <Controller
                    name="stockStatus"
                    control={control}
                    render={({ field }) => (
                      <CustomListbox
                        data={stockStatusOptions}
                        value={
                          stockStatusOptions.find(
                            (o) => o.value === field.value,
                          ) || null
                        }
                        onChange={(option) => field.onChange(option?.value)}
                        displayField="label"
                        placeholder="Select Stock Status"
                        label="Stock Status"
                        error={errors?.stockStatus?.message}
                      />
                    )}
                  />
                </div>

                <h4 className="text-base font-semibold text-gray-900 mt-8 mb-4">
                  Dealer Details
                </h4>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Input
                    {...register("dealerName")}
                    label="Dealer Name *"
                    placeholder="Enter dealer name"
                    error={errors?.dealerName?.message}
                  />

                  <Input
                    {...register("dealerMobile")}
                    label="Mobile Number *"
                    type="tel"
                    inputMode="numeric"
                    placeholder="Enter mobile number"
                    error={errors?.dealerMobile?.message}
                  />

                  <Input
                    {...register("dealerEmail")}
                    label="Email *"
                    type="email"
                    placeholder="Enter email"
                    error={errors?.dealerEmail?.message}
                  />

                  <Input
                    {...register("dealerGstNo")}
                    label="GST No. (Optional)"
                    placeholder="Enter GST number"
                    error={errors?.dealerGstNo?.message}
                  />

                  <Textarea
                    {...register("dealerAddress")}
                    label="Address *"
                    placeholder="Enter dealer address"
                    rows={3}
                    className="md:col-span-2 lg:col-span-4"
                    error={errors?.dealerAddress?.message}
                  />
                </div>
              </div>

              {/* SEO Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-6">
                  SEO Details
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                  <Input
                    {...register("seoTitle")}
                    label="SEO Title"
                    placeholder="Enter SEO title"
                    error={errors?.seoTitle?.message}
                  />
                  <Input
                    {...register("seoUrl")}
                    label="SEO URL"
                    placeholder="Enter SEO URL"
                    error={errors?.seoUrl?.message}
                  />
                  <Textarea
                    {...register("metaDescription")}
                    label="Meta Description"
                    placeholder="Enter meta description"
                    maxLength={160}
                    rows={2}
                    description="Max 160 characters"
                    error={errors?.metaDescription?.message}
                  />
                  <Input
                    {...register("keywords")}
                    label="Keywords"
                    placeholder="Enter keywords"
                    description="Comma separated keywords"
                    error={errors?.keywords?.message}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="px-6 md:px-8 lg:px-10 py-6 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row justify-between gap-3">
              <Button
                type="button"
                variant="outlined"
                className="min-w-[7rem] order-2 sm:order-1 cursor-pointer"
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>
              <div className="flex flex-col sm:flex-row gap-3 order-1 sm:order-2">
                <Button type="submit" className="min-w-[9rem] cursor-pointer">
                  {isEdit ? "Update & Next" : "Save & Next"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
