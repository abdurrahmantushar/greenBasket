"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import type { LucideIcon } from "lucide-react";
import {
  Tags,  Bell,
  ChevronDown,
  ChevronRight,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Search,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { Avatar, EmptyState, Skeleton } from "./dashboard-shared";

type DashboardRole = "admin" | "manager" | "customer";

type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
};

const navigation: Record<DashboardRole, NavItem[]> = {
admin: [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Store Managers", href: "/admin/store-managers", icon: Users },
  { name: "Stores", href: "/admin/stores", icon: Store },
  { name: "Categories", href: "/admin/categories", icon: Tags },
  { name: "Transactions", href: "/admin/transactions", icon: Receipt },
  { name: "My Profile", href: "/admin/profile", icon: Settings },
  {
  name: "Store Requests",
  href: "/admin/store-requests",
  icon: Store,
},
{
  name: "User Management",
  href: "/admin/users",
  icon: Users,
}
],

  manager: [
    { name: "Dashboard", href: "/manager", icon: LayoutDashboard },
    { name: "My Store", href: "/manager/my-store", icon: Store },
    { name: "Manage Products", href: "/manager/products", icon: Package },
    { name: "Manage Orders", href: "/manager/orders", icon: Receipt },
    { name: "My Profile", href: "/manager/profile", icon: UserCircle },
    {name: "Store Request",href: "/manager/store-request",icon: Store,}
  ],

  customer: [
    { name: "Dashboard", href: "/customer", icon: LayoutDashboard },
    { name: "My Orders", href: "/customer/orders", icon: Package },
    { name: "Transactions", href: "/customer/transactions", icon: Receipt },
    { name: "Track Order", href: "/customer/track-order", icon: Truck },
    { name: "My Cart", href: "/customer/cart", icon: ShoppingCart },
    { name: "My Wishlist", href: "/customer/wishlist", icon: Heart },
    { name: "My Addresses", href: "/customer/addresses", icon: MapPin },
    { name: "My Profile", href: "/customer/profile", icon: UserCircle },
  ],
};

const profileHrefs: Record<DashboardRole, string> = {
  admin: "/admin/profile",
  manager: "/manager/profile",
  customer: "/customer/profile",
};

const roleLabels: Record<DashboardRole, string> = {
  admin: "Administrator",
  manager: "Store Manager",
  customer: "Customer",
};

function SidebarContent({
  role,
  collapsed,
  mobile,
  pathname,
  userName,
  userEmail,
  userImage,
  isPending,
  loggingOut,
  onNavigate,
  onLogout,
  onCollapse,
}: {
  role: DashboardRole;
  collapsed: boolean;
  mobile: boolean;
  pathname: string;
  userName: string;
  userEmail: string;
  userImage?: string | null;
  isPending: boolean;
  loggingOut: boolean;
  onNavigate: () => void;
  onLogout: () => void;
  onCollapse?: () => void;
}) {
  const items = navigation[role];
  const hideLabels = collapsed && !mobile;
  const activeLayoutId = mobile ? "mobile-nav-active" : "desktop-nav-active";

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0F5F24] via-[#0D5320] to-[#0A4319] text-white">
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
          hideLabels ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        <Link
          href={`/${role}`}
          onClick={onNavigate}
          title="GreenBasket Dashboard"
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
            <Image
              src="/images/logo/GreenBasketLogo.png"
              alt="GreenBasket"
              width={32}
              height={32}
              className="size-8 object-contain"
            />
          </span>

          {!hideLabels && (
            <span className="min-w-0">
              <span className="block truncate text-base font-extrabold leading-tight tracking-tight">
                GreenBasket
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-green-200/80">
                {roleLabels[role]}
              </span>
            </span>
          )}
        </Link>

        {!mobile && !hideLabels && onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="rounded-lg p-1.5 text-green-100/80 transition hover:bg-white/10 hover:text-white"
          >
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>

      {mobile && (
        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close navigation menu"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-green-100 transition hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>
      )}

      {!mobile && hideLabels && onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Expand sidebar"
          title="Expand sidebar"
          className="mx-auto mt-3 rounded-lg p-2 text-green-100/80 transition hover:bg-white/10 hover:text-white"
        >
          <PanelLeftOpen size={18} />
        </button>
      )}

      <nav
        aria-label={`${roleLabels[role]} navigation`}
        className="flex-1 overflow-y-auto px-3 py-5"
      >
        {!hideLabels && (
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-green-200/60">
            {role === "admin"
              ? "Admin Menu"
              : role === "manager"
                ? "Manager Menu"
                : "Customer Menu"}
          </p>
        )}

        <div className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isBase = item.href === `/${role}`;
            const active = isBase
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={hideLabels ? item.name : undefined}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-xl py-2.5 text-sm font-semibold transition ${
                  hideLabels ? "justify-center px-2" : "px-3"
                } ${
                  active
                    ? "text-white"
                    : "text-green-100/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={activeLayoutId}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-xl bg-white/15 ring-1 ring-inset ring-white/15"
                  />
                )}

                <Icon size={19} className="relative z-10 shrink-0" />

                {!hideLabels && (
                  <span className="relative z-10 flex-1 truncate">
                    {item.name}
                  </span>
                )}

                {active && !hideLabels && (
                  <span className="relative z-10 size-1.5 rounded-full bg-[#86EFAC]" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        {isPending ? (
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-2.5">
            <Skeleton className="size-10 shrink-0 rounded-full bg-white/20" />

            {!hideLabels && (
              <div className="w-full space-y-2">
                <Skeleton className="h-3 w-24 bg-white/20" />
                <Skeleton className="h-2.5 w-32 bg-white/20" />
              </div>
            )}
          </div>
        ) : (
          <div
            className={`flex items-center gap-3 rounded-xl bg-white/10 p-2.5 ${
              hideLabels ? "justify-center" : ""
            }`}
          >
            <div className="relative">
              <Avatar
                name={userName}
                image={userImage}
                size={sizeForCollapsed(hideLabels)}
              />
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#0D5320] bg-[#4ADE80]" />
            </div>

            {!hideLabels && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">
                  {userName}
                </p>
                <p className="truncate text-[11px] text-green-100/70">
                  {userEmail || roleLabels[role]}
                </p>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          title={hideLabels ? "Logout" : undefined}
          className={`mt-2 flex w-full items-center gap-3 rounded-xl py-2.5 text-xs font-bold text-red-100 transition hover:bg-red-500/20 hover:text-white disabled:opacity-50 ${
            hideLabels ? "justify-center px-2" : "px-3"
          }`}
        >
          <LogOut size={17} className="shrink-0" />

          {!hideLabels && (
            <span>{loggingOut ? "Logging out..." : "Logout"}</span>
          )}
        </button>
      </div>
    </div>
  );
}

function sizeForCollapsed(hideLabels: boolean): "sm" | "md" {
  return hideLabels ? "sm" : "md";
}

export default function DashboardShell({
  role,
  children,
}: {
  role: DashboardRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const items = navigation[role];

  const activeItem =
    items.find((item) =>
      item.href === `/${role}`
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? items[0];

  const user = session?.user;
  const userName = user?.name || roleLabels[role];
  const userEmail = user?.email || "Signed in to GreenBasket";
  const userImage = user?.image;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut();
      setProfileOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-300 lg:block ${
          collapsed ? "w-[84px]" : "w-64"
        }`}
      >
        <SidebarContent
          role={role}
          collapsed={collapsed}
          mobile={false}
          pathname={pathname}
          userName={userName}
          userEmail={userEmail}
          userImage={userImage}
          isPending={isPending}
          loggingOut={loggingOut}
          onNavigate={() => {}}
          onLogout={handleLogout}
          onCollapse={() => setCollapsed((value) => !value)}
        />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 32,
              }}
              className="relative h-full w-72 shadow-2xl"
            >
              <SidebarContent
                role={role}
                collapsed={false}
                mobile
                pathname={pathname}
                userName={userName}
                userEmail={userEmail}
                userImage={userImage}
                isPending={isPending}
                loggingOut={loggingOut}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ${
          collapsed ? "lg:pl-[84px]" : "lg:pl-64"
        }`}
      >
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-[#16852B] lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <span className="capitalize">{role}</span>
                <ChevronRight size={12} />
                <span className="text-slate-600">{activeItem.name}</span>
              </div>

              <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                {activeItem.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                toast.info(
                  "Dashboard search will be available after API integration."
                );
              }}
              className="relative hidden md:block"
            >
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                aria-label="Search (coming soon)"
                title="Search integration coming soon"
                placeholder="Search... (coming soon)"
                readOnly
                className="h-10 w-56 rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-3 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#16852B]/40 focus:bg-white xl:w-72"
              />
            </form>

            <div ref={notificationsRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                className="relative flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#16852B]/30 hover:text-[#16852B]"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 size-2 rounded-full bg-[#E62E20] ring-2 ring-white" />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">
                        Notifications
                      </p>

                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                        Soon
                      </span>
                    </div>

                    <EmptyState
                      title="No notifications yet"
                      description="Notifications will appear here once the API is connected."
                      icon={Bell}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 transition hover:border-[#16852B]/30 hover:bg-[#F0FDF4]/60"
              >
                {isPending ? (
                  <Skeleton className="size-9 rounded-full" />
                ) : (
                  <Avatar name={userName} image={userImage} size="md" />
                )}

                <div className="hidden max-w-28 text-left sm:block">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {userName}
                  </p>

                  <p className="truncate text-[10px] font-semibold text-[#16852B]">
                    {roleLabels[role]}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`text-slate-400 transition ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                  >
                    <div className="border-b border-slate-100 bg-[#F8FAFC] px-4 py-3.5">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {userName}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {userEmail}
                      </p>

                      <span className="mt-2 inline-flex rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-bold text-[#16852B]">
                        {roleLabels[role]}
                      </span>
                    </div>

                    <div className="p-2">
                      <Link
                        href={profileHrefs[role]}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-[#16852B]"
                      >
                        <UserCircle size={16} />
                        My Profile
                      </Link>

                      <Link
                        href="/"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-[#16852B]"
                      >
                        <Home size={16} />
                        GreenBasket Storefront
                      </Link>

                      <div className="my-2 border-t border-slate-100" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <LogOut size={16} />
                        {loggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
