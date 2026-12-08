import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RefreshCw,
  Search,
  ShoppingCart,
  Ticket,
} from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { useToast } from '../context/ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';
const PAGE_SIZE = 20;
const ALL_LIMIT = 100;
const ABANDONED_AFTER_HOURS = 24;

function authHeaders() {
  const token = localStorage.getItem('token');

  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return 'EGP 0.00';
  }

  return `EGP ${amount.toLocaleString('en-EG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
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
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function hoursSince(value) {
  if (!value) {
    return Number.POSITIVE_INFINITY;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return Number.POSITIVE_INFINITY;
  }

  return (Date.now() - date.getTime()) / 3600000;
}

function isAbandoned(cart) {
  return Number(cart?.itemCount) > 0 && hoursSince(cart?.updatedAt) >= ABANDONED_AFTER_HOURS;
}

function matchesSearch(cart, term) {
  const username = String(cart?.user?.username || '').toLowerCase();
  const email = String(cart?.user?.email || '').toLowerCase();
  const id = String(cart?._id || '').toLowerCase();

  return username.includes(term) || email.includes(term) || id.includes(term);
}

async function fetchCarts({ page, search }) {
  const term = search.trim().toLowerCase();

  if (!term) {
    const { data } = await axios.get(`${API_BASE_URL}/orders/admin/carts`, {
      params: { page, limit: PAGE_SIZE },
      headers: authHeaders(),
    });

    return {
      items: Array.isArray(data?.carts) ? data.carts : [],
      total: Number(data?.total) || 0,
      page: Number(data?.currentPage) || page,
      totalPages: Math.max(1, Number(data?.totalPages) || 1),
      filtered: false,
      scanned: 0,
    };
  }

  const { data } = await axios.get(`${API_BASE_URL}/orders/admin/carts`, {
    params: { page: 1, limit: ALL_LIMIT },
    headers: authHeaders(),
  });

  const all = Array.isArray(data?.carts) ? data.carts : [];
  const matches = all.filter((cart) => matchesSearch(cart, term));
  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * PAGE_SIZE;

  return {
    items: matches.slice(start, start + PAGE_SIZE),
    total: matches.length,
    page: safePage,
    totalPages,
    filtered: true,
    scanned: all.length,
  };
}

function SummaryCard({ label, value, hint, icon: Icon, tone = 'default' }) {
  const tones = {
    default: 'bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300',
    warning: 'bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
    neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
          {hint ? (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
          ) : null}
        </div>
        {Icon ? (
          <span className={`rounded-lg p-2 ${tones[tone] || tones.default}`}>
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
    </div>
  );
}

function StateBadge({ abandoned }) {
  if (abandoned) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
        <AlertTriangle className="h-3.5 w-3.5" />
        Abandoned (derived)
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
      <ShoppingCart className="h-3.5 w-3.5" />
      Active
    </span>
  );
}

export default function AdminCartsPage() {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [carts, setCarts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, filtered: false, scanned: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
      }

      setError('');

      try {
        const result = await fetchCarts({ page, search });
        setCarts(result.items);
        setMeta({
          total: result.total,
          page: result.page,
          totalPages: result.totalPages,
          filtered: result.filtered,
          scanned: result.scanned,
        });
      } catch (err) {
        const message =
          err?.response?.data?.message || 'Could not load the carts. Please try again.';
        setError(message);
        setCarts([]);

        if (silent) {
          toast.error(message);
        }
      } finally {
        setLoading(false);
      }
    },
    [page, search, toast]
  );

  useEffect(() => {
    load();
  }, [load]);

  const summary = useMemo(() => {
    const abandoned = carts.filter((cart) => isAbandoned(cart)).length;
    const items = carts.reduce((total, cart) => total + (Number(cart?.itemCount) || 0), 0);
    const value = carts.reduce((total, cart) => total + (Number(cart?.subtotal) || 0), 0);

    return { abandoned, items, value };
  }, [carts]);

  const handleRefresh = async () => {
    await load({ silent: true });
    toast.success('Carts refreshed');
  };

  const rangeStart = meta.total === 0 ? 0 : (meta.page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(meta.page * PAGE_SIZE, meta.total);
  const pageNumbers = Array.from({ length: meta.totalPages }, (_, index) => index + 1).filter(
    (number) =>
      meta.totalPages <= 7 ||
      number === 1 ||
      number === meta.totalPages ||
      Math.abs(number - meta.page) <= 1
  );

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Open customer carts
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Carts with at least one item. The abandoned flag is derived from the last activity
              time, because the API does not report abandonment itself.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            icon={RefreshCw}
            loading={loading && carts.length > 0}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
        </div>

        <div className="mt-4 max-w-md">
          <Input
            icon={Search}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by username, email or cart id"
            aria-label="Search carts"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label={meta.filtered ? 'Matching carts' : 'Carts'}
          value={meta.total}
          hint={
            meta.filtered
              ? `Searched all ${meta.scanned} open carts`
              : `${meta.totalPages} page${meta.totalPages === 1 ? '' : 's'} of ${PAGE_SIZE}`
          }
          icon={ShoppingCart}
        />
        <SummaryCard
          label="Abandoned (derived)"
          value={summary.abandoned}
          hint={`No activity for ${ABANDONED_AFTER_HOURS}+ hours, on this page`}
          icon={AlertTriangle}
          tone="warning"
        />
        <SummaryCard label="Items on this page" value={summary.items} icon={Ticket} tone="neutral" />
        <SummaryCard
          label="Cart value on this page"
          value={formatAmount(summary.value)}
          icon={ShoppingCart}
          tone="neutral"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Spinner size="lg" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading carts...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-500" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{error}</p>
            <Button variant="outline" size="sm" onClick={() => load()}>
              Try again
            </Button>
          </div>
        ) : carts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <ShoppingCart className="h-8 w-8 text-slate-400" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {search ? 'No carts match that search.' : 'No open carts right now.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {search
                ? `Checked all ${meta.scanned} open carts.`
                : 'Carts appear here as soon as a customer adds an item.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Subtotal</th>
                  <th className="px-4 py-3 font-semibold">Coupon</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                  <th className="px-4 py-3 font-semibold">Last activity</th>
                  <th className="px-4 py-3 font-semibold">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {carts.map((cart) => {
                  const abandoned = isAbandoned(cart);
                  const couponCode = cart?.coupon?.code;

                  return (
                    <tr
                      key={cart._id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {cart?.user?.username || 'Unknown customer'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {cart?.user?.email || 'No email'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                        {Number(cart?.itemCount) || 0}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {formatAmount(cart?.subtotal)}
                      </td>
                      <td className="px-4 py-3">
                        {couponCode ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                            <Ticket className="h-3.5 w-3.5" />
                            {couponCode}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {formatDateTime(cart?.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                          <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                          {formatDateTime(cart?.updatedAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StateBadge abandoned={abandoned} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && carts.length > 0 ? (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {rangeStart} to {rangeEnd} of {meta.total}
              {meta.filtered ? ' matching carts' : ' carts'}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={meta.page <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              {pageNumbers.map((number, index) => {
                const previous = pageNumbers[index - 1];
                const gap = previous && number - previous > 1;

                return (
                  <span key={number} className="flex items-center gap-1">
                    {gap ? <span className="px-1 text-xs text-slate-400">...</span> : null}
                    <button
                      type="button"
                      onClick={() => setPage(number)}
                      aria-current={number === meta.page ? 'page' : undefined}
                      className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition-colors ${
                        number === meta.page
                          ? 'bg-primary-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {number}
                    </button>
                  </span>
                );
              })}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((current) => Math.min(meta.totalPages, current + 1))}
                disabled={meta.page >= meta.totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
