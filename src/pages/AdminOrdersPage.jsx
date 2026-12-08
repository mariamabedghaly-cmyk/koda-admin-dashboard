import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Inbox,
  MapPin,
  PencilLine,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';
import StatusBadge from '../components/admin/StatusBadge';
import StatusUpdateModal, {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  api,
  formatAmount,
  getApiErrorMessage,
  shortOrderId,
} from '../components/admin/StatusUpdateModal';
import { useToast } from '../context/ToastContext';


const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

const PAYMENT_STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
};

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 20, 50];

const DEFAULT_FILTERS = {
  status: '',
  paymentStatus: '',
  from: '',
  to: '',
  sort: 'createdAt:desc',
};

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'totalPrice:desc', label: 'Highest total' },
  { value: 'totalPrice:asc', label: 'Lowest total' },
];

const FIELD_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800';

const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';

const PAGER_BUTTON =
  'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-slate-200 px-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800';

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function formatDateTime(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date);
}

function pluralize(count, singular, plural = `${singular}s`) {
  const safeCount = Number(count) || 0;

  return `${safeCount} ${safeCount === 1 ? singular : plural}`;
}

function cleanParams(params) {
  return Object.entries(params).reduce((accumulator, [key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      accumulator[key] = value;
    }

    return accumulator;
  }, {});
}

async function fetchOrders(params = {}, { signal } = {}) {
  const { data } = await api.get('/orders/admin', { params: cleanParams(params), signal });

  return {
    orders: Array.isArray(data?.orders) ? data.orders : [],
    total: Number(data?.total) || 0,
    currentPage: Number(data?.currentPage) || 1,
    totalPages: Number(data?.totalPages) || 0,
  };
}

async function fetchOrder(orderId, { signal } = {}) {
  const { data } = await api.get(`/orders/admin/${orderId}`, { signal });

  return data?.order || null;
}

function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items = [];
  const push = (value) => {
    if (items[items.length - 1] !== value) {
      items.push(value);
    }
  };

  push(1);

  if (currentPage > 3) {
    push('start-gap');
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    push(pageNumber);
  }

  if (currentPage < totalPages - 2) {
    push('end-gap');
  }

  push(totalPages);

  return items;
}


const PAYMENT_TONES = {
  pending:
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  failed: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  refunded:
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
};

const PAYMENT_DOTS = {
  pending: 'bg-amber-500',
  paid: 'bg-emerald-500',
  failed: 'bg-rose-500',
  refunded: 'bg-slate-400',
};

function PaymentBadge({ status }) {
  const key = String(status || 'unknown').toLowerCase();
  const tone = PAYMENT_TONES[key] || PAYMENT_TONES.refunded;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${tone}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${PAYMENT_DOTS[key] || 'bg-slate-400'}`} />
      {key}
    </span>
  );
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      {children}
    </h4>
  );
}

function SummaryRow({ label, value, emphasis = false }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className={emphasis ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}>
        {label}
      </span>
      <span
        className={
          emphasis
            ? 'text-base font-bold text-slate-900 dark:text-white'
            : 'font-medium text-slate-700 dark:text-slate-200'
        }
      >
        {value}
      </span>
    </div>
  );
}

function TableHead() {
  return (
    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
      <tr>
        <th scope="col" className="whitespace-nowrap px-3 py-3 sm:px-4">
          Order
        </th>
        <th scope="col" className="whitespace-nowrap px-3 py-3 sm:px-4">
          Customer
        </th>
        <th scope="col" className="whitespace-nowrap px-3 py-3 text-right sm:px-4">
          Total
        </th>
        <th scope="col" className="whitespace-nowrap px-3 py-3 sm:px-4">
          Placed
        </th>
        <th scope="col" className="hidden whitespace-nowrap px-3 py-3 sm:px-4 xl:table-cell">
          Payment
        </th>
        <th scope="col" className="whitespace-nowrap px-3 py-3 sm:px-4">
          Status
        </th>
        <th scope="col" className="whitespace-nowrap px-3 py-3 text-right sm:px-4">
          Actions
        </th>
      </tr>
    </thead>
  );
}

function Pagination({ meta, limit, onPageChange, onLimitChange }) {
  const { total, totalPages, currentPage } = meta;
  const firstRow = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const lastRow = Math.min(currentPage * limit, total);
  const pageItems = getPageItems(currentPage, Math.max(totalPages, 1));

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{firstRow}</span>
        {'–'}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{lastRow}</span> of{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{total}</span> orders
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          Rows
          <select
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <nav className="flex items-center gap-1" aria-label="Order list pages">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className={PAGER_BUTTON}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pageItems.map((item) =>
            typeof item === 'number' ? (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === currentPage ? 'page' : undefined}
                className={`${PAGER_BUTTON} ${
                  item === currentPage
                    ? 'border-primary-600 bg-primary-600 text-white hover:bg-primary-700 dark:border-primary-600 dark:bg-primary-600 dark:text-white'
                    : ''
                }`}
              >
                {item}
              </button>
            ) : (
              <span key={item} className="px-1 text-xs text-slate-400 dark:text-slate-500">
                …
              </span>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
            className={PAGER_BUTTON}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </div>
  );
}


function OrderDetailsModal({ open, orderId, refreshToken = 0, onClose, onUpdateStatus }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!open || !orderId) {
      setOrder(null);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchOrder(orderId, { signal: controller.signal })
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((loadError) => {
        if (loadError?.code === 'ERR_CANCELED') {
          return;
        }

        setError(getApiErrorMessage(loadError, 'We could not load this order. Please try again.'));
        setLoading(false);
      });

    return () => controller.abort();
  }, [open, orderId, refreshToken, retryToken]);

  const items = Array.isArray(order?.items) ? order.items : [];
  const address = order?.shippingAddress || null;
  const customer = order?.user && typeof order.user === 'object' ? order.user : null;
  const discount = Number(order?.discount) || 0;

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>
        Close
      </Button>
      <Button icon={PencilLine} onClick={() => onUpdateStatus?.(order)} disabled={!order}>
        Update status
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Order details"
      description={order ? `Order #${shortOrderId(order._id)} placed ${formatDateTime(order.createdAt)}` : undefined}
      footer={footer}
      size="lg"
    >
      {loading ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <Spinner size="lg" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading order...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <AlertCircle className="h-5 w-5" />
          </span>
          <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <Button variant="outline" icon={RefreshCw} onClick={() => setRetryToken((token) => token + 1)}>
            Try again
          </Button>
        </div>
      ) : !order ? (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">No order to show.</p>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} />
            <PaymentBadge status={order.paymentStatus} />
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {order.paymentMethod ? `${order.paymentMethod} payment` : 'Payment method unknown'}
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            <span className="mr-2 font-semibold uppercase tracking-wide">Order ID</span>
            <span className="break-all font-mono text-slate-600 dark:text-slate-300">{order._id}</span>
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <SectionTitle icon={User}>Customer</SectionTitle>
              <div className="mt-2 space-y-0.5 text-sm">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {customer?.username || address?.fullName || 'Unknown customer'}
                </p>
                <p className="break-all text-slate-500 dark:text-slate-400">
                  {customer?.email || 'Account no longer available'}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {customer?.phone || address?.phone || 'No phone on file'}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <SectionTitle icon={MapPin}>Shipping address</SectionTitle>
              {address ? (
                <div className="mt-2 space-y-0.5 text-sm text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">{address.fullName}</p>
                  <p>{address.address}</p>
                  <p>{[address.city, address.country].filter(Boolean).join(', ')}</p>
                  {address.postalCode ? (
                    <p className="text-slate-500 dark:text-slate-400">{address.postalCode}</p>
                  ) : null}
                  {address.phone ? <p className="text-slate-500 dark:text-slate-400">{address.phone}</p> : null}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No shipping address on this order.</p>
              )}
            </div>
          </div>

          <div>
            <SectionTitle>Items ({items.length})</SectionTitle>
            <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {items.map((item, index) => (
                <li key={`${item.product || item.name}-${index}`} className="flex items-center gap-3 px-3 py-2.5">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 shrink-0 rounded-md border border-slate-200 object-cover dark:border-slate-700"
                    />
                  ) : (
                    <span className="h-10 w-10 shrink-0 rounded-md border border-dashed border-slate-300 dark:border-slate-700" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{item.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatAmount(item.price)} x {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {formatAmount((Number(item.price) || 0) * (Number(item.quantity) || 0))}
                  </p>
                </li>
              ))}
              {items.length === 0 ? (
                <li className="px-3 py-3 text-sm text-slate-500 dark:text-slate-400">This order has no items.</li>
              ) : null}
            </ul>
          </div>

          <div className="space-y-1.5 rounded-lg bg-slate-50 px-3 py-3 dark:bg-slate-800/60">
            <SummaryRow label="Subtotal" value={formatAmount(order.subtotal)} />
            <SummaryRow label="Shipping" value={formatAmount(order.shippingFee)} />
            <SummaryRow label="Tax" value={formatAmount(order.tax)} />
            {discount > 0 ? <SummaryRow label="Discount" value={`-${formatAmount(discount)}`} /> : null}
            <div className="mt-1 border-t border-slate-200 pt-2 dark:border-slate-700">
              <SummaryRow label="Total" value={formatAmount(order.totalPrice)} emphasis />
            </div>
          </div>

          {order.customerNote || order.adminNote ? (
            <div className="space-y-2 text-sm">
              {order.customerNote ? (
                <div className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                  <SectionTitle>Customer note</SectionTitle>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{order.customerNote}</p>
                </div>
              ) : null}
              {order.adminNote ? (
                <div className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                  <SectionTitle>Admin note</SectionTitle>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{order.adminNote}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}


export default function AdminOrdersPage() {
  const toast = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 0, currentPage: 1 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [detailOrderId, setDetailOrderId] = useState(null);
  const [detailRefreshToken, setDetailRefreshToken] = useState(0);
  const [statusOrder, setStatusOrder] = useState(null);

  const query = useMemo(() => {
    const [sortBy, sortDir] = filters.sort.split(':');

    return {
      page,
      limit,
      status: filters.status,
      paymentStatus: filters.paymentStatus,
      from: filters.from,
      to: filters.to,
      sortBy,
      sortDir,
    };
  }, [page, limit, filters]);

  const loadOrders = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (!silent) {
        setLoading(true);
      }

      setError('');

      try {
        const data = await fetchOrders(query, { signal });
        setOrders(data.orders);
        setMeta({ total: data.total, totalPages: data.totalPages, currentPage: data.currentPage });
        setLoading(false);
        setRefreshing(false);
      } catch (loadError) {
        if (loadError?.code === 'ERR_CANCELED') {
          return;
        }

        setError(getApiErrorMessage(loadError, 'We could not load the orders. Check your connection and try again.'));
        setLoading(false);
        setRefreshing(false);
      }
    },
    [query]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadOrders({ signal: controller.signal });

    return () => controller.abort();
  }, [loadOrders]);

  const activeFilterCount = ['status', 'paymentStatus', 'from', 'to'].filter((key) => filters[key]).length;
  const dateRangeInvalid = Boolean(filters.from && filters.to && filters.from > filters.to);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(DEFAULT_FILTERS);
  };

  const refresh = () => {
    setRefreshing(true);
    loadOrders({ silent: true });
  };

  const handleStatusUpdated = (updatedOrder, context) => {
    const orderId = updatedOrder?._id || context?.order?._id;

    if (orderId) {
      setOrders((current) =>
        current.map((row) =>
          row._id === orderId
            ? {
                ...row,
                status: updatedOrder?.status ?? context?.status ?? row.status,
                paymentStatus: updatedOrder?.paymentStatus ?? row.paymentStatus,
                adminNote: updatedOrder?.adminNote ?? row.adminNote,
                updatedAt: updatedOrder?.updatedAt ?? row.updatedAt,
              }
            : row
        )
      );
    }

    setStatusOrder(null);
    setDetailRefreshToken((token) => token + 1);

    const label = ORDER_STATUS_LABELS[context?.status] || context?.status || 'updated';
    toast.success(`Order #${shortOrderId(updatedOrder?._id || context?.order?._id)} moved to ${label}`);

    if (filters.status) {
      loadOrders({ silent: true });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          Review every customer order, open its details, and move it through the fulfilment steps.
        </p>
        <Button
          variant="outline"
          icon={RefreshCw}
          onClick={refresh}
          loading={refreshing}
          className="self-start sm:self-auto"
        >
          Refresh
        </Button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            Filters
            {activeFilterCount > 0 ? (
              <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                {activeFilterCount}
              </span>
            ) : null}
          </div>
          {activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          ) : null}
        </div>

        <div className="grid gap-3 px-4 py-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <label className="block">
            <span className={LABEL_CLASS}>Order status</span>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(event) => updateFilter('status', event.target.value)}
              className={FIELD_CLASS}
            >
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Payment status</span>
            <select
              id="filter-payment"
              value={filters.paymentStatus}
              onChange={(event) => updateFilter('paymentStatus', event.target.value)}
              className={FIELD_CLASS}
            >
              <option value="">All payments</option>
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PAYMENT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Placed from</span>
            <input
              id="filter-from"
              type="date"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(event) => updateFilter('from', event.target.value)}
              className={FIELD_CLASS}
            />
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Placed to</span>
            <input
              id="filter-to"
              type="date"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(event) => updateFilter('to', event.target.value)}
              className={FIELD_CLASS}
            />
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Sort by</span>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(event) => updateFilter('sort', event.target.value)}
              className={FIELD_CLASS}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {dateRangeInvalid ? (
          <p className="flex items-center gap-1.5 px-4 pb-4 text-xs font-medium text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-3.5 w-3.5" />
            The start date is after the end date, so no orders will match.
          </p>
        ) : null}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {error ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
              <AlertCircle className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Could not load orders</p>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{error}</p>
            </div>
            <Button variant="outline" icon={RefreshCw} onClick={() => loadOrders()}>
              Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <TableHead />
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {Array.from({ length: 5 }).map((_, rowIndex) => (
                  <tr key={rowIndex} className="animate-pulse">
                    <td className="px-3 py-3 sm:px-4">
                      <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <div className="ml-auto h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                    <td className="hidden px-3 py-3 sm:px-4 xl:table-cell">
                      <div className="h-3.5 w-20 rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <div className="h-5 w-24 rounded-full bg-slate-200 dark:bg-slate-700" />
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <div className="ml-auto h-5 w-16 rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
              <Inbox className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">No orders found</p>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {activeFilterCount > 0
                  ? 'No orders match the current filters. Try widening them.'
                  : 'Orders will appear here as soon as customers check out.'}
              </p>
            </div>
            {activeFilterCount > 0 ? (
              <Button variant="outline" icon={RotateCcw} onClick={resetFilters}>
                Reset filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <caption className="sr-only">Customer orders with status and payment state</caption>
                <TableHead />
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {orders.map((order) => {
                    const customer = order.user && typeof order.user === 'object' ? order.user : null;
                    const itemCount = Array.isArray(order.items)
                      ? order.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
                      : 0;

                    return (
                      <tr key={order._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4">
                          <button
                            type="button"
                            onClick={() => setDetailOrderId(order._id)}
                            title={order._id}
                            className="font-mono text-xs font-semibold text-primary-700 hover:underline dark:text-primary-300"
                          >
                            #{shortOrderId(order._id)}
                          </button>
                          <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                            {pluralize(itemCount, 'item')}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4">
                          <span className="block font-medium text-slate-800 dark:text-slate-100">
                            {customer?.username || 'Unknown customer'}
                          </span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">
                            {customer?.email || 'Account no longer available'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-800 sm:px-4 dark:text-slate-100">
                          {formatAmount(order.totalPrice)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600 sm:px-4 dark:text-slate-300">
                          {formatDateTime(order.createdAt)}
                        </td>
                        <td className="hidden whitespace-nowrap px-3 py-3 sm:px-4 xl:table-cell">
                          <PaymentBadge status={order.paymentStatus} />
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setDetailOrderId(order._id)}
                              aria-label={`View order ${shortOrderId(order._id)}`}
                              title="View order"
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setStatusOrder(order)}
                              aria-label={`Update status for order ${shortOrderId(order._id)}`}
                              title="Update status"
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 xl:hidden"
                            >
                              <PencilLine className="h-4 w-4" />
                            </button>
                            <span className="hidden xl:inline-flex">
                              <Button
                                size="sm"
                                variant="outline"
                                icon={PencilLine}
                                onClick={() => setStatusOrder(order)}
                              >
                                Update
                              </Button>
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              meta={meta}
              limit={limit}
              onPageChange={(nextPage) => setPage(Math.min(Math.max(1, nextPage), Math.max(meta.totalPages, 1)))}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
            />
          </>
        )}
      </section>

      <OrderDetailsModal
        open={Boolean(detailOrderId)}
        orderId={detailOrderId}
        refreshToken={detailRefreshToken}
        onClose={() => setDetailOrderId(null)}
        onUpdateStatus={(order) => {
          if (order) {
            setStatusOrder(order);
          }
        }}
      />

      <StatusUpdateModal
        open={Boolean(statusOrder)}
        order={statusOrder}
        onClose={() => setStatusOrder(null)}
        onUpdated={handleStatusUpdated}
      />
    </div>
  );
}
