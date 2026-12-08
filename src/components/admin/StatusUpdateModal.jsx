import { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertCircle, Check, Mail } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StatusBadge from './StatusBadge';


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
];

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

const MAX_ADMIN_NOTE_LENGTH = 1000;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error || error.code === 'ERR_CANCELED') {
    return '';
  }

  const data = error.response?.data;

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  return data?.message || data?.error || error.message || fallback;
}

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatAmount(value) {
  const amount = Number(value);

  return Number.isFinite(amount) ? amountFormatter.format(amount) : '—';
}

export function shortOrderId(id) {
  if (!id) {
    return '—';
  }

  return String(id).slice(-6).toUpperCase();
}

async function updateOrderStatus(orderId, { status, adminNote }) {
  const payload = { status };
  const note = typeof adminNote === 'string' ? adminNote.trim() : '';

  if (note) {
    payload.adminNote = note;
  }

  const { data } = await api.patch(`/orders/admin/${orderId}/status`, payload);

  return data?.order || null;
}


const FIELD_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800';

const STATUS_HINTS = {
  pending: 'Waiting for confirmation. No email is required at this step.',
  confirmed: 'The order is accepted and queued for fulfilment.',
  processing: 'The items are being picked and packed.',
  shipped: 'The parcel has left the warehouse and is on its way.',
  delivered: 'The customer received the order. This closes it as successful.',
  cancelled: 'The order is stopped. Tell the customer why in the note.',
  returned: 'The customer sent the order back and it has been received.',
};

export default function StatusUpdateModal({ open, order, onClose, onUpdated }) {
  const [status, setStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setStatus(order?.status || 'pending');
    setAdminNote('');
    setError('');
    setSubmitting(false);
  }, [open, order]);

  const currentStatus = order?.status || '';
  const isUnchanged = Boolean(currentStatus) && status === currentStatus;
  const isNoteTooLong = adminNote.length > MAX_ADMIN_NOTE_LENGTH;
  const canSubmit = Boolean(order?._id) && Boolean(status) && !isUnchanged && !isNoteTooLong && !submitting;

  const handleClose = () => {
    if (submitting) {
      return;
    }

    onClose?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const updatedOrder = await updateOrderStatus(order._id, { status, adminNote });
      onUpdated?.(updatedOrder, { order, status });
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'We could not update this order. Please try again.'));
      setSubmitting(false);
    }
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={handleClose} disabled={submitting}>
        Cancel
      </Button>
      <Button type="submit" form="status-update-form" icon={Check} loading={submitting} disabled={!canSubmit}>
        Update status
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Update order status"
      description={order ? `Order #${shortOrderId(order._id)}` : undefined}
      footer={footer}
      size="md"
    >
      <form id="status-update-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Current status
            </p>
            <div className="mt-1">
              <StatusBadge status={currentStatus || 'unknown'} />
            </div>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Order total
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {formatAmount(order?.totalPrice)}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="order-status-select"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            New status
          </label>
          <select
            id="order-status-select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            disabled={submitting}
            className={FIELD_CLASS}
          >
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {ORDER_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {isUnchanged
              ? 'This is already the current status. Pick another one to continue.'
              : STATUS_HINTS[status] || ''}
          </p>
        </div>

        <div>
          <label
            htmlFor="order-admin-note"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Note for the customer <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="order-admin-note"
            rows={4}
            value={adminNote}
            onChange={(event) => setAdminNote(event.target.value)}
            disabled={submitting}
            placeholder="For example: dispatched with Aramex, tracking number 4471..."
            className={`${FIELD_CLASS} resize-y ${
              isNoteTooLong ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30' : ''
            }`}
          />
          <div className="mt-1.5 flex items-start justify-between gap-3">
            <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              The customer receives a status update email that includes this note.
            </p>
            <span
              className={`shrink-0 text-xs font-medium ${
                isNoteTooLong ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {adminNote.length}/{MAX_ADMIN_NOTE_LENGTH}
            </span>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
