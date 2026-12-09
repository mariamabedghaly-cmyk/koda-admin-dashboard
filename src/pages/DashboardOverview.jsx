import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  AlertCircle,
  Clock3,
  Heart,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import StatCard from '../components/admin/StatCard';
import StatusBadge from '../components/admin/StatusBadge';
import { useToast } from '../context/ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';
const AUTO_REFRESH_MS = 60000;
const RECENT_ORDERS_LIMIT = 6;

const STATUS_ORDER = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
];

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#0ea5e9',
  processing: '#6366f1',
  shipped: '#1d41f5',
  delivered: '#10b981',
  cancelled: '#f43f5e',
  returned: '#94a3b8',
};

function authHeaders() {
  const token = localStorage.getItem('token');

  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return 'EGP 0';
  }

  return `EGP ${amount.toLocaleString('en-EG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatCompactAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return 'EGP 0';
  }

  if (amount >= 1000000) {
    return `EGP ${(amount / 1000000).toFixed(1)}M`;
  }

  if (amount >= 100000) {
    return `EGP ${(amount / 1000).toFixed(1)}K`;
  }

  return formatAmount(amount);
}

function formatNumber(value) {
  const amount = Number(value);

  return Number.isFinite(amount) ? amount.toLocaleString('en-EG') : '0';
}

function formatDateTime(value) {
  if (!value) {
    return 'Unknown';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatClock(value) {
  if (!value) {
    return 'not yet';
  }

  return value.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function shortOrderId(id) {
  const value = String(id || '');

  return value ? `#${value.slice(-6).toUpperCase()}` : '#—';
}

async function fetchOverview({ signal } = {}) {
  const headers = authHeaders();

  const [dashboardResponse, wishlistResponse, productsResponse] = await Promise.all([
    axios.get(`${API_BASE_URL}/orders/admin/dashboard`, { headers, signal }),
    axios
      .get(`${API_BASE_URL}/wishlists/admin/stats`, { headers, signal })
      .catch(() => null),
    axios
      .get(`${API_BASE_URL}/products`, { params: { limit: 1 }, signal })
      .catch(() => null),
  ]);

  const dashboard = dashboardResponse?.data?.dashboard || {};
  const statistics = wishlistResponse?.data?.statistics || null;

  return {
    orders: dashboard.orders || {},
    revenue: dashboard.revenue || {},
    recentOrders: Array.isArray(dashboard.recentOrders)
      ? dashboard.recentOrders.slice(0, RECENT_ORDERS_LIMIT)
      : [],
    totalCustomers: Number(dashboard.totalCustomers) || 0,
    wishlistTotal: statistics ? Number(statistics.totalWishlists) || 0 : null,
    wishlistItems: statistics ? Number(statistics.totalWishlistProducts) || 0 : null,
    productTotal: productsResponse ? Number(productsResponse?.data?.totalProducts) || 0 : null,
  };
}

function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {children}
    </div>
  );
}

function ChartHeader({ title, description, action }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

function OrdersByStatusChart({ segments, total }) {
  const radius = 62;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
        <ShoppingBag className="h-8 w-8 text-slate-400" />
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">No orders yet</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          The chart fills in as customers place orders.
        </p>
      </div>
    );
  }

  let drawn = 0;

  return (
    <div className="flex flex-col items-center gap-6 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 160 160" className="h-40 w-40 -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-slate-100 dark:stroke-slate-800"
          />
          {segments.map((segment) => {
            const length = (segment.percentage / 100) * circumference;
            const circle = (
              <circle
                key={segment.status}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                strokeWidth={strokeWidth}
                stroke={STATUS_COLORS[segment.status]}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-drawn}
                className="transition-all duration-500"
              />
            );

            drawn += length;

            return circle;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatNumber(total)}</p>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            orders
          </p>
        </div>
      </div>

      <ul className="w-full space-y-2 sm:max-w-[16rem]">
        {segments.map((segment) => (
          <li key={segment.status} className="flex items-center gap-2.5 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: STATUS_COLORS[segment.status] }}
            />
            <span className="flex-1 text-slate-600 dark:text-slate-300">
              {STATUS_LABELS[segment.status]}
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatNumber(segment.count)}
            </span>
            <span className="w-10 text-right text-xs text-slate-500 dark:text-slate-400">
              {segment.percentage.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RevenueChart({ thisMonth, lastMonth, growthPercent, total }) {
  const highest = Math.max(thisMonth, lastMonth, 1);
  const bars = [
    { label: 'This month', value: thisMonth, tone: 'bg-primary-600 dark:bg-primary-500' },
    { label: 'Last month', value: lastMonth, tone: 'bg-slate-300 dark:bg-slate-700' },
  ];
  const isGrowing = growthPercent >= 0;
  const TrendIcon = isGrowing ? TrendingUp : TrendingDown;

  if (thisMonth === 0 && lastMonth === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
        <Wallet className="h-8 w-8 text-slate-400" />
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">No sales recorded</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Revenue appears here once the first order is paid.
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 py-6">
      <div className="flex items-end justify-center gap-10 sm:gap-16">
        {bars.map((bar) => {
          const height = Math.max(6, Math.round((bar.value / highest) * 100));

          return (
            <div key={bar.label} className="flex w-24 flex-col items-center gap-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {formatAmount(bar.value)}
              </p>
              <div className="flex h-32 w-full items-end">
                <div
                  className={`w-full rounded-t-lg transition-all duration-500 ${bar.tone}`}
                  style={{ height: `${height}%` }}
                />
              </div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {bar.label}
              </p>
            </div>
          );
        })}
      </div>

      <div
        className={`mt-6 flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
          isGrowing
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
        }`}
      >
        <TrendIcon className="h-3.5 w-3.5" />
        {isGrowing ? '+' : ''}
        {Number(growthPercent) || 0}% compared with last month
      </div>

      <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
        {formatAmount(total)} earned across every order
      </p>
    </div>
  );
}

export default function DashboardOverview() {
  const toast = useToast();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      try {
        const next = await fetchOverview();
        setOverview(next);
        setUpdatedAt(new Date());
      } catch (err) {
        const message =
          err?.response?.data?.message || 'Could not load the dashboard data. Please try again.';
        setError(message);

        if (silent) {
          toast.error(message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      load({ silent: true });
    }, AUTO_REFRESH_MS);

    return () => window.clearInterval(timer);
  }, [load]);

  const orders = overview?.orders || {};
  const revenue = overview?.revenue || {};

  const statusSegments = useMemo(() => {
    const total = Number(orders.total) || 0;

    if (total === 0) {
      return [];
    }

    return STATUS_ORDER.map((status) => ({
      status,
      count: Number(orders[status]) || 0,
    }))
      .filter((segment) => segment.count > 0)
      .map((segment) => ({
        ...segment,
        percentage: (segment.count / total) * 100,
      }));
  }, [orders]);

  const totalOrders = Number(orders.total) || 0;
  const pendingOrders = Number(orders.pending) || 0;
  const growthPercent = Number(revenue.growthPercent) || 0;

  const handleRefresh = async () => {
    await load({ silent: true });
    toast.success('Dashboard refreshed');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <Spinner size="lg" />
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading store performance...</p>
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <AlertCircle className="h-9 w-9 text-rose-500" />
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{error}</p>
        <Button variant="outline" size="sm" onClick={() => load()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Store performance
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
              <Clock3 className="h-3.5 w-3.5" />
              <span>Updated {formatClock(updatedAt)}</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span>Refreshes every 60 seconds</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span>{formatNumber(overview?.totalCustomers)} customers</span>
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            icon={RefreshCw}
            loading={refreshing}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total revenue"
          value={formatCompactAmount(revenue.total)}
          icon={Wallet}
          color="emerald"
          trend={`${growthPercent > 0 ? '+' : ''}${growthPercent}%`}
          hint="vs last month"
        />
        <StatCard
          title="Total orders"
          value={formatNumber(totalOrders)}
          icon={ShoppingBag}
          color="primary"
          hint={`${formatNumber(pendingOrders)} waiting on review`}
        />
        <StatCard
          title="Total products"
          value={overview?.productTotal === null ? '—' : formatNumber(overview?.productTotal)}
          icon={Package}
          color="amber"
          hint="in the catalogue"
        />
        <StatCard
          title="Wishlist count"
          value={overview?.wishlistTotal === null ? '—' : formatNumber(overview?.wishlistTotal)}
          icon={Heart}
          color="rose"
          hint={`${formatNumber(overview?.wishlistItems)} saved items`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <ChartHeader
            title="Orders by status"
            description="Every order in the store, grouped by its current status."
          />
          <OrdersByStatusChart segments={statusSegments} total={totalOrders} />
        </Card>

        <Card>
          <ChartHeader
            title="Revenue"
            description="Paid revenue for the current and previous month."
          />
          <RevenueChart
            thisMonth={Number(revenue.thisMonth) || 0}
            lastMonth={Number(revenue.lastMonth) || 0}
            growthPercent={growthPercent}
            total={Number(revenue.total) || 0}
          />
        </Card>
      </div>

      <Card>
        <ChartHeader
          title="Recent orders"
          description="The latest orders placed in the store."
          action={
            <Link
              to="/orders"
              className="text-xs font-semibold text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
            >
              View all orders
            </Link>
          }
        />

        {overview?.recentOrders?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {overview.recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {shortOrderId(order._id)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {order?.user?.username || 'Guest'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order?.user?.email || 'No email'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {formatNumber(Array.isArray(order.items) ? order.items.length : 0)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                      {formatAmount(order.totalPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
            <ShoppingBag className="h-8 w-8 text-slate-400" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              No orders have been placed yet
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
