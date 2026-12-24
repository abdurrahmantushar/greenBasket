
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  ChevronDown,
  Menu,
  X,
  Gift,
  Leaf,
  LayoutDashboard,
  Package,
  Store,
  Users,
  Receipt,
  Settings,
  LogOut,
  UserCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { productService, type Product } from "@/services/product.service";
import CartDrawer from "@/components/cart/cart-drawer";
import { useCart } from "@/components/cart/cart-context";
import { useSession, signOut } from "@/lib/auth-client";
import {
  categoryService,
  type Category,
} from "@/services/category.service";
import {
  wishlistService,
  WISHLIST_UPDATED_EVENT,
} from "@/services/wishlist.service";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Deals", href: "/deals" },
];

const roleNavigation = {
  customer: [
    { name: "Dashboard", href: "/customer", icon: LayoutDashboard },
    { name: "My Orders", href: "/customer/orders", icon: Package },
    { name: "My Wishlist", href: "/customer/wishlist", icon: Heart },
    { name: "My Profile", href: "/customer/profile", icon: UserCircle },
  ],
  manager: [
    { name: "Dashboard", href: "/manager", icon: LayoutDashboard },
    { name: "My Store", href: "/manager/my-store", icon: Store },
    { name: "Manage Products", href: "/manager/products", icon: Package },
    { name: "Manage Orders", href: "/manager/orders", icon: Receipt },
    { name: "My Profile", href: "/manager/profile", icon: UserCircle },
  ],
  admin: [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Store Managers", href: "/admin/store-managers", icon: Users },
    { name: "Stores", href: "/admin/stores", icon: Store },
    { name: "Transactions", href: "/admin/transactions", icon: Receipt },
    { name: "My Profile", href: "/admin/profile", icon: Settings },
  ],
};

type UserRole = keyof typeof roleNavigation;

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState("");
  const searchRequestId = useRef(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [wishlistCount, setWishlistCount] = useState(0);

  const { itemCount } = useCart();
  const { data: session, isPending } = useSession();

  const user = session?.user;

  const userRole = (
    user as typeof user & { role?: string }
  )?.role?.toLowerCase() as UserRole | undefined;

  const role: UserRole =
    userRole && userRole in roleNavigation ? userRole : "customer";

  const userName = user?.name || "GreenBasket User";
  const userEmail = user?.email || "";
  const userImage = user?.image;

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const dashboardLinks = roleNavigation[role];

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const result = await categoryService.getAllCategories();

        if (active) {
          setCategories(result.filter((category) => category.isActive));
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

useEffect(() => {
  let active = true;

  const fetchWishlistCount = async () => {
    if (isPending) return;

    if (!user || role !== "customer") {
      setWishlistCount(0);
      return;
    }

    try {
      const result = await wishlistService.getWishlist();

      if (active) {
        setWishlistCount(result.total);
      }
    } catch {
      if (active) {
        setWishlistCount(0);
      }
    }
  };

  const handleWishlistUpdate = (event: Event) => {
    const customEvent = event as CustomEvent<{ total: number }>;

    if (typeof customEvent.detail?.total === "number") {
      setWishlistCount(customEvent.detail.total);
    }
  };

  fetchWishlistCount();

  window.addEventListener(
    WISHLIST_UPDATED_EVENT,
    handleWishlistUpdate,
  );

  return () => {
    active = false;

    window.removeEventListener(
      WISHLIST_UPDATED_EVENT,
      handleWishlistUpdate,
    );
  };
}, [user?.email, isPending, role]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut();
      setProfileOpen(false);
      setMobileMenuOpen(false);
      setWishlistCount(0);
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileCategoriesOpen(false);
  };

  const isActiveLink = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const clearSearch = () => {
    searchRequestId.current += 1;
    setSearchQuery("");
    setSuggestions([]);
    setSuggestionsOpen(false);
    setSuggestionsLoading(false);
    setSuggestionsError("");
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchQuery.trim();

    searchRequestId.current += 1;
    setSuggestionsOpen(false);
    setSuggestions([]);
    setSuggestionsLoading(false);
    setSuggestionsError("");
    closeMobileMenu();

    router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  };

  useEffect(() => {
    const query = searchQuery.trim();
    const requestId = ++searchRequestId.current;

    if (!query) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      setSuggestionsError("");
      return;
    }

    setSuggestionsLoading(true);
    setSuggestionsError("");
    setSuggestions([]);

    const timeout = setTimeout(async () => {
      try {
        const result = await productService.getAllProducts({
          search: query,
          page: 1,
          limit: 6,
        });

        if (requestId !== searchRequestId.current) return;

        setSuggestions(result.products);
      } catch (err) {
        if (requestId !== searchRequestId.current) return;

        setSuggestions([]);
        setSuggestionsError(
          err instanceof Error
            ? err.message
            : "Failed to load search suggestions",
        );
      } finally {
        if (requestId === searchRequestId.current) {
          setSuggestionsLoading(false);
        }
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        !(event.target as HTMLElement)?.closest?.("[data-navbar-search]")
      ) {
        setSuggestionsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () =>
      document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const renderSuggestions = (mobile = false) => {
    if (!suggestionsOpen || !searchQuery.trim()) return null;

    return (
      <div
        className={`absolute left-0 right-0 z-[70] overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 shadow-xl ${
          mobile ? "top-12 max-h-72" : "top-14 max-h-80"
        }`}
      >
        {suggestionsLoading ? (
          <div className="flex items-center gap-2 px-4 py-3 text-sm text-gray-500">
            <Loader2 size={15} className="animate-spin" />
            Searching products...
          </div>
        ) : suggestionsError ? (
          <p className="px-4 py-3 text-sm text-red-600">
            {suggestionsError}
          </p>
        ) : suggestions.length === 0 ? (
          <p className="px-4 py-3 text-sm text-gray-500">
            No products found for &ldquo;{searchQuery.trim()}&rdquo;
          </p>
        ) : (
          suggestions.map((product) => {
            const discount = product.discount || 0;
            const finalPrice = product.price * (1 - discount / 100);

            return (
              <Link
                key={product._id}
                href={`/products/${product._id}`}
                onClick={() => {
                  setSuggestionsOpen(false);
                  closeMobileMenu();
                }}
                className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-green-50"
              >
                <Image
                  src={
                    product.images?.[0] ||
                    "/images/products/product-placeholder.png"
                  }
                  alt={product.name}
                  width={36}
                  height={36}
                  unoptimized
                  className="size-9 shrink-0 rounded-md object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800">
                  {product.name}
                </span>
                <span className="shrink-0 text-xs font-bold text-[#16852B]">
                  ৳{finalPrice.toFixed(2)}
                </span>
              </Link>
            );
          })
        )}
      </div>
    );
  };

  const renderCategories = (mobile = false) => {
    if (categoriesLoading) {
      return (
        <p className="px-4 py-3 text-sm text-gray-500">
          Loading categories...
        </p>
      );
    }

    if (categories.length === 0) {
      return (
        <p className="px-4 py-3 text-sm text-gray-500">
          No categories available.
        </p>
      );
    }

    return categories.map((category) => (
      <Link
        key={category._id}
        href={`/shop?category=${encodeURIComponent(category.slug)}`}
        onClick={() => {
          setCategoryOpen(false);

          if (mobile) {
            closeMobileMenu();
          }
        }}
        className={`block text-sm text-gray-600 transition hover:bg-green-50 hover:text-green-700 ${
          mobile ? "rounded-lg px-3 py-2.5" : "px-4 py-3"
        }`}
      >
        {category.name}
      </Link>
    ));
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm">
      <div className="bg-[#16852B] px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
        <div className="flex items-center justify-center gap-2">
          <Leaf size={15} />
          <span>Free Delivery on Your First Order</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">
            Fresh Groceries, Happy Life
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[96px] items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center">
              <Image
                src="/images/logo/GreenBasketLogo.png"
                alt="GreenBasket Logo"
                width={85}
                height={85}
                className="h-[85px] w-[85px] object-contain"
              />
            </div>

            <div>
              <Image
                src="/images/logo/GreenBasket.png"
                alt="GreenBasket"
                width={170}
                height={130}
                className="h-auto w-[155px] object-contain"
              />
            </div>
          </Link>

          <div className="hidden flex-1 items-center gap-3 lg:flex lg:max-w-[650px]">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCategoryOpen(!categoryOpen)}
                aria-expanded={categoryOpen}
                className="flex h-12 items-center gap-2 rounded-full border border-gray-200 px-5 text-base font-medium text-gray-700 transition hover:border-green-600"
              >
                All Categories
                <ChevronDown
                  size={18}
                  className={`transition ${
                    categoryOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {categoryOpen && (
                <div className="absolute left-0 top-14 z-50 max-h-80 w-60 overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
                  {renderCategories()}
                </div>
              )}
            </div>

            <div className="relative flex-1" data-navbar-search>
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-12 w-full items-center overflow-hidden rounded-full border border-gray-200 bg-white transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100"
              >
                <input
                  type="search"
                  name="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setSuggestionsOpen(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setSuggestionsOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setSuggestionsOpen(false);
                  }}
                  placeholder="Search for products..."
                  autoComplete="off"
                  className="h-full min-w-0 flex-1 px-5 text-base text-gray-700 outline-none placeholder:text-gray-400"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="px-2 text-gray-400 transition hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Search"
                  className="flex h-full w-14 items-center justify-center bg-[#16852B] text-white transition hover:bg-green-800"
                >
                  <Search size={22} />
                </button>
              </form>

              {renderSuggestions()}
            </div>
          </div>

          <div className="hidden items-center gap-8 md:flex">
            <Link
              href="/deals"
              className={`flex flex-col items-center gap-1.5 transition hover:text-green-700 ${
                isActiveLink("/deals") ? "text-green-700" : "text-gray-700"
              }`}
            >
              <Gift size={24} />
              <span className="text-sm font-medium">Deals</span>
            </Link>

            {!isPending && user && role === "customer" && (
              <>
                <Link
                  href="/customer/wishlist"
                  className="relative flex flex-col items-center gap-1.5 text-gray-700 transition hover:text-green-700"
                >
                  <Heart size={24} />
                  {wishlistCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[11px] text-white">
                      {wishlistCount > 99 ? "99+" : wishlistCount}
                    </span>
                  )}
                  <span className="text-sm font-medium">Wishlist</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label="Open cart"
                  className="relative flex flex-col items-center gap-1.5 text-gray-700 transition hover:text-green-700"
                >
                  <ShoppingCart size={24} />
                  {itemCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[11px] text-white">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  )}
                  <span className="text-sm font-medium">Cart</span>
                </button>
              </>
            )}

            {isPending ? (
              <div className="h-10 w-24 animate-pulse rounded-full bg-gray-100" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                  className="flex items-center gap-2 rounded-full border border-gray-100 p-1.5 pr-3 transition hover:bg-green-50"
                >
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#e8f5e9] text-sm font-bold text-[#16852B]">
                    {userImage ? (
                      <span
                        className="h-full w-full bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${userImage}")`,
                        }}
                      />
                    ) : (
                      initials
                    )}
                  </div>

                  <div className="max-w-28 text-left">
                    <p className="truncate text-sm font-bold text-gray-800">
                      {userName}
                    </p>
                    <p className="text-[10px] font-semibold capitalize text-[#16852B]">
                      {role}
                    </p>
                  </div>

                  <ChevronDown
                    size={16}
                    className={`text-gray-500 transition ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-14 z-[60] w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                    <div className="border-b border-gray-100 bg-green-50/70 p-4">
                      <p className="truncate text-sm font-bold text-[#183B20]">
                        {userName}
                      </p>
                      <p className="mt-1 truncate text-xs text-gray-500">
                        {userEmail}
                      </p>
                      <span className="mt-3 inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold capitalize text-green-800">
                        {role}
                      </span>
                    </div>

                    <div className="p-2">
                      {dashboardLinks.map((item) => {
                        const Icon = item.icon;

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                          >
                            <Icon size={18} />
                            {item.name}
                          </Link>
                        );
                      })}

                      <div className="my-2 border-t border-gray-100" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <LogOut size={18} />
                        {loggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="flex items-center gap-2 rounded-full border border-[#16852B] px-5 py-2.5 text-sm font-bold text-[#16852B] transition hover:bg-green-50"
                >
                  <UserRound size={18} />
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-full bg-[#16852B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-800"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg p-2.5 text-gray-700 transition hover:bg-green-50 hover:text-green-700 md:hidden"
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        <div className="hidden items-center justify-between border-t border-gray-100 py-3 md:flex">
          <div className="flex items-center gap-8">
            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg bg-[#16852B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                <Menu size={17} />
                Categories
                <ChevronDown size={15} />
              </button>

              <div className="invisible absolute left-0 top-full z-50 mt-2 max-h-80 w-60 overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                {renderCategories()}
              </div>
            </div>

            <nav className="flex items-center gap-7">
              {navLinks.map((link) => {
                const active = isActiveLink(link.href);

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`text-sm font-medium transition hover:text-green-700 ${
                      active
                        ? "border-b-2 border-green-700 pb-1 text-green-700"
                        : "text-gray-700"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-gray-100 py-4 md:hidden">
            <div className="relative mb-4" data-navbar-search>
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-11 overflow-hidden rounded-lg border border-gray-200"
              >
                <input
                  type="search"
                  name="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setSuggestionsOpen(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setSuggestionsOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setSuggestionsOpen(false);
                  }}
                  placeholder="Search groceries..."
                  autoComplete="off"
                  className="min-w-0 flex-1 px-3 text-sm outline-none"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="px-2 text-gray-400 transition hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Search"
                  className="bg-green-700 px-4 text-white"
                >
                  <Search size={18} />
                </button>
              </form>

              {renderSuggestions(true)}
            </div>

            <nav className="flex flex-col">
              {navLinks.map((link) => {
                const active = isActiveLink(link.href);

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={closeMobileMenu}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-3 text-sm font-medium transition hover:bg-green-50 hover:text-green-700 ${
                      active ? "text-green-700" : "text-gray-700"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-2">
              <button
                type="button"
                onClick={() =>
                  setMobileCategoriesOpen(!mobileCategoriesOpen)
                }
                aria-expanded={mobileCategoriesOpen}
                className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold text-gray-700 transition hover:bg-green-50 hover:text-green-700"
              >
                <span className="flex items-center gap-2">
                  <Menu size={18} />
                  Categories
                </span>

                <ChevronDown
                  size={17}
                  className={`transition ${
                    mobileCategoriesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileCategoriesOpen && (
                <div className="ml-3 max-h-64 overflow-y-auto border-l border-green-100 pl-3">
                  {renderCategories(true)}
                </div>
              )}
            </div>

            <div className="my-3 border-t border-gray-100" />

            {isPending ? (
              <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
            ) : user ? (
              <>
                <div className="mb-3 flex items-center gap-3 rounded-xl bg-green-50 p-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-sm font-bold text-green-700">
                    {userImage ? (
                      <span
                        className="h-full w-full bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${userImage}")`,
                        }}
                      />
                    ) : (
                      initials
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#183B20]">
                      {userName}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {userEmail}
                    </p>
                    <p className="mt-1 text-xs font-bold capitalize text-green-700">
                      {role}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  {dashboardLinks.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                      >
                        <Icon size={18} />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>

                {role === "customer" && (
                  <div className="my-3 grid grid-cols-2 gap-3">
                    <Link
                      href="/customer/wishlist"
                      onClick={closeMobileMenu}
                      className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
                    >
                      <Heart size={18} />
                      Wishlist ({wishlistCount})
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        closeMobileMenu();
                        setCartOpen(true);
                      }}
                      className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
                    >
                      <ShoppingCart size={18} />
                      Cart ({itemCount})
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-3 flex w-full items-center gap-3 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <LogOut size={18} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-bold text-green-800"
                >
                  <UserRound size={18} />
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center rounded-lg bg-green-700 p-3 text-sm font-bold text-white"
                >
                  Register
                </Link>

                <Link
                  href="/shop?sort=discount"
                  onClick={closeMobileMenu}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
                >
                  <Gift size={18} />
                  Deals
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
