import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  Lock,
  Settings,
  Package,
  Tag,
  ClipboardList,
  CheckCircle2,
  Image as ImageIcon,
  Upload,
  Save,
  KeyRound,
  Eye,
  EyeOff,
  Home,
  RotateCcw,
  MapPin,
  Phone,
  MessageCircle,
  Copy,
  AlertTriangle,
  Banknote,
  Smartphone,
  ArrowLeft,
  Edit3,
  LogOut,
} from 'lucide-react';

// ==================== TIPOS ====================

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  inStock: boolean;
}

interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  estimatedTime: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

type PaymentMethod = 'cash' | 'mpesa' | 'emola' | 'mkesh';

type OrderStatus = 'Pendente' | 'Confirmada' | 'Em Entrega' | 'Entregue' | 'Cancelada';

type StoreTheme = 'classic' | 'warm' | 'dark';

interface StoreSettings {
  storeName: string;
  slogan: string;
  whatsappNumber: string;
  adminPassword: string;
  logoUrl: string;
  theme?: StoreTheme;
}

interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  zoneName: string;
  deliveryFee: number;
  items: { productId: string; name: string; price: number; quantity: number }[];
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  idempotencyKey?: string;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'URBANSHOP',
  slogan: 'Beleza • Cosméticos • Brinquedos e mais',
  whatsappNumber: '877929645',
  adminPassword: 'UsAdmin#94',
  logoUrl: '',
  theme: 'classic',
};

const DEFAULT_DELIVERY_ZONES: DeliveryZone[] = [
  { id: 'matola-sede', name: 'Matola Sede / Fomento', fee: 50, estimatedTime: '30 - 45 min' },
  { id: 'matola-rio', name: 'Matola Rio', fee: 75, estimatedTime: '45 - 60 min' },
  { id: 'liberidade', name: 'Liberdade', fee: 60, estimatedTime: '35 - 50 min' },
  { id: 'trevo', name: 'Trevo / Machava', fee: 70, estimatedTime: '40 - 55 min' },
  { id: 'patrice', name: 'Patrice Lumumba', fee: 80, estimatedTime: '45 - 60 min' },
  { id: 't3', name: 'T3 / Zona Verde', fee: 85, estimatedTime: '50 - 70 min' },
  { id: 'intaka', name: 'Intaka / Boquisso', fee: 100, estimatedTime: '60 - 80 min' },
];

// CORRIGIDO: esta constante não existia e a app não arrancava
const DEFAULT_CATEGORIES: string[] = ['Cosméticos', 'Perfumes', 'Cuidados de Pele', 'Brinquedos'];

const STORE_STYLES = `
  *, *::before, *::after { box-sizing: border-box; }
  body {
    background-color: #F8FAFC;
    color: #0A192F;
    margin: 0;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  img {
    max-width: 100%;
    height: auto;
    display: block;
  }
  button { cursor: pointer; font-family: inherit; }
  input, select, textarea { font-family: inherit; color: #0A192F; }
  input::placeholder, textarea::placeholder { color: #94A3B8; }
  option { color: #0A192F; background-color: #FFFFFF; }
  @media (max-width: 640px) {
    .mobile-compact-header { height: 3.1rem !important; padding-left: 0.5rem !important; padding-right: 0.5rem !important; }
    .mobile-hero { padding-top: 0.85rem !important; padding-bottom: 0.95rem !important; }
    .mobile-hero-title { font-size: 1.2rem !important; line-height: 1.18 !important; }
    .mobile-grid { gap: 0.5rem !important; }
    .mobile-card-body { padding: 0.5rem !important; }
    .mobile-card-title { font-size: 0.72rem !important; line-height: 1.18 !important; }
    .mobile-card-price { font-size: 0.8rem !important; }
    .mobile-add-btn { padding: 0.36rem 0.45rem !important; font-size: 0.68rem !important; border-radius: 0.55rem !important; }
  }
  .min-h-screen { min-height: 100vh; }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .flex-wrap { flex-wrap: wrap; }
  .flex-1 { flex: 1 1 0%; }
  .items-center { align-items: center; }
  .items-start { align-items: flex-start; }
  .justify-center { justify-content: center; }
  .justify-between { justify-content: space-between; }
  .justify-end { justify-content: flex-end; }
  .gap-1 { gap: 0.25rem; }
  .gap-1\\.5 { gap: 0.375rem; }
  .gap-2 { gap: 0.5rem; }
  .gap-2\\.5 { gap: 0.625rem; }
  .gap-3 { gap: 0.75rem; }
  .gap-4 { gap: 1rem; }
  .gap-5 { gap: 1.25rem; }
  .gap-6 { gap: 1.5rem; }
  .space-y-1 > * + * { margin-top: 0.25rem; }
  .space-y-2 > * + * { margin-top: 0.5rem; }
  .space-y-2\\.5 > * + * { margin-top: 0.625rem; }
  .space-y-3 > * + * { margin-top: 0.75rem; }
  .space-y-3\\.5 > * + * { margin-top: 0.875rem; }
  .space-y-4 > * + * { margin-top: 1rem; }
  .space-y-5 > * + * { margin-top: 1.25rem; }
  .space-y-6 > * + * { margin-top: 1.5rem; }

  /* CORRIGIDO: o "gap" aqui anulava as classes gap-* */
  .grid { display: grid; }
  .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
  .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

  .max-w-7xl { max-width: 80rem; margin-left: auto; margin-right: auto; }
  .max-w-4xl { max-width: 56rem; margin-left: auto; margin-right: auto; }
  .max-w-2xl { max-width: 42rem; }
  .max-w-xl { max-width: 36rem; margin-left: auto; margin-right: auto; }
  .max-w-md { max-width: 28rem; margin-left: auto; margin-right: auto; }
  .max-w-\\[165px\\] { max-width: 165px; }
  .min-w-0 { min-width: 0; }
  .min-w-\\[20px\\] { min-width: 20px; }
  .min-w-\\[16px\\] { min-width: 16px; }

  .w-full { width: 100%; }
  .w-3 { width: 0.75rem; } .h-3 { height: 0.75rem; }
  .w-3\\.5 { width: 0.875rem; } .h-3\\.5 { height: 0.875rem; }
  .w-4 { width: 1rem; } .h-4 { height: 1rem; }
  .w-5 { width: 1.25rem; } .h-5 { height: 1.25rem; }
  .w-7 { width: 1.75rem; } .h-7 { height: 1.75rem; }
  .w-9 { width: 2.25rem; } .h-9 { height: 2.25rem; }
  .w-10 { width: 2.5rem; } .h-10 { height: 2.5rem; }
  .w-11 { width: 2.75rem; } .h-11 { height: 2.75rem; }
  .w-12 { width: 3rem; } .h-12 { height: 3rem; }
  .w-14 { width: 3.5rem; } .h-14 { height: 3.5rem; }
  .w-16 { width: 4rem; } .h-16 { height: 4rem; }
  .w-20 { width: 5rem; }
  .h-20 { height: 5rem; }
  .h-36 { height: 9rem; }
  .h-full { height: 100%; }
  .max-h-64 { max-height: 16rem; }
  .max-h-\\[600px\\] { max-height: 600px; }
  .aspect-\\[4\\/3\\] { aspect-ratio: 4 / 3; }
  .object-cover { object-fit: cover; }

  .p-1 { padding: 0.25rem; }
  .p-1\\.5 { padding: 0.375rem; }
  .p-2 { padding: 0.5rem; }
  .p-2\\.5 { padding: 0.625rem; }
  .p-3 { padding: 0.75rem; }
  .p-3\\.5 { padding: 0.875rem; }
  .p-4 { padding: 1rem; }
  .p-5 { padding: 1.25rem; }
  .p-6 { padding: 1.5rem; }
  .p-10 { padding: 2.5rem; }
  .px-1\\.5 { padding-left: 0.375rem; padding-right: 0.375rem; }
  .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
  .px-2\\.5 { padding-left: 0.625rem; padding-right: 0.625rem; }
  .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
  .px-3\\.5 { padding-left: 0.875rem; padding-right: 0.875rem; }
  .px-4 { padding-left: 1rem; padding-right: 1rem; }
  .px-5 { padding-left: 1.25rem; padding-right: 1.25rem; }
  .py-0\\.5 { padding-top: 0.125rem; padding-bottom: 0.125rem; }
  .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
  .py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
  .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
  .py-2\\.5 { padding-top: 0.625rem; padding-bottom: 0.625rem; }
  .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
  .py-3\\.5 { padding-top: 0.875rem; padding-bottom: 0.875rem; }
  .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
  .py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
  .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
  .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
  .pt-2 { padding-top: 0.5rem; }
  .pt-3 { padding-top: 0.75rem; }
  .pt-5 { padding-top: 1.25rem; }
  .pb-1 { padding-bottom: 0.25rem; }
  .pb-2 { padding-bottom: 0.5rem; }
  .pb-3 { padding-bottom: 0.75rem; }
  .pb-10 { padding-bottom: 2.5rem; }
  .pb-20 { padding-bottom: 5rem; }
  .pl-10 { padding-left: 2.5rem; }
  .pr-1 { padding-right: 0.25rem; }
  .pr-9 { padding-right: 2.25rem; }
  .pr-11 { padding-right: 2.75rem; }
  .mt-0\\.5 { margin-top: 0.125rem; }
  .mt-1 { margin-top: 0.25rem; }
  .mt-1\\.5 { margin-top: 0.375rem; }
  .mt-2 { margin-top: 0.5rem; }
  .mt-2\\.5 { margin-top: 0.625rem; }
  .mt-3 { margin-top: 0.75rem; }
  .mt-4 { margin-top: 1rem; }
  .mt-5 { margin-top: 1.25rem; }
  .mt-6 { margin-top: 1.5rem; }
  .mt-auto { margin-top: auto; }
  .mb-1 { margin-bottom: 0.25rem; }
  .mb-1\\.5 { margin-bottom: 0.375rem; }
  .mb-2 { margin-bottom: 0.5rem; }
  .mb-3 { margin-bottom: 0.75rem; }
  .mb-5 { margin-bottom: 1.25rem; }
  .mb-6 { margin-bottom: 1.5rem; }
  .mx-auto { margin-left: auto; margin-right: auto; }
  .ml-2 { margin-left: 0.5rem; }

  .bg-white, .bg-slate-50, .bg-slate-100 { color: #0A192F; }
  .bg-white { background-color: #FFFFFF; }
  .bg-slate-50 { background-color: #F8FAFC; }
  .bg-slate-100 { background-color: #F1F5F9; }
  .bg-slate-200 { background-color: #E2E8F0; }
  .bg-emerald-50 { background-color: #ECFDF5; }
  .bg-emerald-100 { background-color: #D1FAE5; }
  .bg-emerald-600 { background-color: #059669; }
  .bg-emerald-600\\/90 { background-color: rgba(5, 150, 105, 0.9); }
  .bg-amber-50 { background-color: #FFFBEB; }
  .bg-red-50 { background-color: #FEF2F2; }
  .bg-red-100 { background-color: #FEE2E2; }
  .bg-black\\/50 { background-color: rgba(0, 0, 0, 0.5); }
  .bg-gradient-to-r { background-image: linear-gradient(to right, #D4AF37, #C59B27); }
  .bg-gradient-to-br { background-image: linear-gradient(135deg, #0A192F 0%, #0F2342 55%, #0A192F 100%); }

  /* Cores personalizadas (sem precisar de Tailwind) */
  .bg-\\[\\#0A192F\\] { background-color: #0A192F; }
  .bg-\\[\\#071222\\] { background-color: #071222; }
  .bg-\\[\\#0F2342\\] { background-color: #0F2342; }
  .bg-\\[\\#0B1320\\] { background-color: #0B1320; }
  .bg-\\[\\#121E33\\] { background-color: #121E33; }
  .bg-\\[\\#0E1829\\] { background-color: #0E1829; }
  .bg-\\[\\#F5EFE6\\] { background-color: #F5EFE6; }
  .bg-\\[\\#FFFDF9\\] { background-color: #FFFDF9; }
  .bg-\\[\\#F7F1E7\\] { background-color: #F7F1E7; }
  .text-\\[\\#0A192F\\] { color: #0A192F; }
  .text-\\[\\#D4AF37\\] { color: #D4AF37; }
  .text-\\[\\#C59B27\\] { color: #C59B27; }
  .border-\\[\\#D4AF37\\] { border-color: #D4AF37; }
  .border-\\[\\#D4AF37\\]\\/20 { border-color: rgba(212, 175, 55, 0.2); }
  .border-\\[\\#D4AF37\\]\\/30 { border-color: rgba(212, 175, 55, 0.3); }
  .border-\\[\\#D4AF37\\]\\/40 { border-color: rgba(212, 175, 55, 0.4); }
  .border-\\[\\#233554\\] { border-color: #233554; }
  .border-\\[\\#2E4369\\] { border-color: #2E4369; }
  .border-\\[\\#E5D9C5\\] { border-color: #E5D9C5; }
  .border-\\[\\#D6C7AE\\] { border-color: #D6C7AE; }

  .text-white { color: #FFFFFF; }
  .text-slate-100 { color: #F1F5F9; }
  .text-slate-200 { color: #E2E8F0; }
  .text-slate-300 { color: #CBD5E1; }
  .text-slate-400 { color: #94A3B8; }
  .text-slate-500 { color: #64748B; }
  .text-slate-600 { color: #475569; }
  .text-slate-700 { color: #334155; }
  .text-emerald-600 { color: #059669; }
  .text-emerald-700 { color: #047857; }
  .text-amber-700 { color: #B45309; }
  .text-amber-800 { color: #92400E; }
  .text-red-500 { color: #EF4444; }
  .text-red-600 { color: #DC2626; }
  .text-red-700 { color: #B91C1C; }

  .text-\\[9px\\] { font-size: 9px; }
  .text-\\[10px\\] { font-size: 10px; }
  .text-\\[11px\\] { font-size: 11px; }
  .text-xs { font-size: 0.75rem; line-height: 1rem; }
  .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
  .text-base { font-size: 1rem; line-height: 1.5rem; }
  .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
  .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
  .text-2xl { font-size: 1.5rem; line-height: 2rem; }

  .font-medium { font-weight: 500; }
  .font-semibold { font-weight: 600; }
  .font-bold { font-weight: 700; }
  .font-extrabold { font-weight: 800; }
  .font-black { font-weight: 900; }
  .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  .uppercase { text-transform: uppercase; }
  .tracking-wide { letter-spacing: 0.025em; }
  .tracking-wider { letter-spacing: 0.05em; }
  .leading-none { line-height: 1; }
  .leading-snug { line-height: 1.375; }
  .leading-tight { line-height: 1.25; }
  .text-center { text-align: center; }
  .text-left { text-align: left; }
  .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .whitespace-nowrap { white-space: nowrap; }
  .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

  .rounded-md { border-radius: 0.375rem; }
  .rounded-lg { border-radius: 0.5rem; }
  .rounded-xl { border-radius: 0.75rem; }
  .rounded-2xl { border-radius: 1rem; }
  .rounded-3xl { border-radius: 1.5rem; }
  .rounded-full { border-radius: 9999px; }

  .border { border: 1px solid #E2E8F0; }
  .border-2 { border: 2px solid #D4AF37; }
  .border-dashed { border-style: dashed; }
  .border-slate-100 { border-color: #F1F5F9; }
  .border-slate-200 { border-color: #E2E8F0; }
  .border-slate-300 { border-color: #CBD5E1; }
  .border-slate-600 { border-color: #475569; }
  .border-amber-200 { border-color: #FDE68A; }
  .border-red-200 { border-color: #FECACA; }
  .border-emerald-200 { border-color: #A7F3D0; }
  .border-t { border-top: 1px solid #E2E8F0; }
  .border-b { border-bottom: 1px solid #E2E8F0; }

  .shadow-sm { box-shadow: 0 1px 2px rgba(10, 25, 47, 0.06); }
  .shadow { box-shadow: 0 2px 6px rgba(10, 25, 47, 0.08); }
  .shadow-md { box-shadow: 0 4px 12px rgba(10, 25, 47, 0.12); }
  .shadow-lg { box-shadow: 0 10px 25px rgba(10, 25, 47, 0.15); }
  .shadow-xl { box-shadow: 0 20px 35px rgba(10, 25, 47, 0.18); }
  .shadow-2xl { box-shadow: 0 25px 50px rgba(0, 0, 0, 0.35); }

  .sticky { position: sticky; }
  .fixed { position: fixed; }
  .relative { position: relative; }
  .absolute { position: absolute; }
  .top-0 { top: 0; }
  .top-2 { top: 0.5rem; }
  .right-2 { right: 0.5rem; }
  .right-3 { right: 0.75rem; }
  .bottom-0 { bottom: 0; }
  .bottom-2 { bottom: 0.5rem; }
  .bottom-20 { bottom: 5rem; }
  .left-0 { left: 0; }
  .left-2 { left: 0.5rem; }
  .left-3\\.5 { left: 0.875rem; }
  .right-0 { right: 0; }
  .-top-1\\.5 { top: -0.375rem; }
  .-right-2 { right: -0.5rem; }
  .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
  .top-1\\/2 { top: 50%; }
  .left-1\\/2 { left: 50%; }
  .-translate-y-1\\/2 { transform: translateY(-50%); }
  .-translate-x-1\\/2 { transform: translateX(-50%); }
  .z-10 { z-index: 10; }
  .z-30 { z-index: 30; }
  .z-40 { z-index: 40; }
  .z-50 { z-index: 50; }
  .overflow-hidden { overflow: hidden; }
  .overflow-x-auto { overflow-x: auto; }
  .overflow-y-auto { overflow-y: auto; }
  .shrink-0 { flex-shrink: 0; }
  .cursor-pointer { cursor: pointer; }
  .hidden { display: none; }
  .inline-flex { display: inline-flex; }
  .inline-block { display: inline-block; }
  .block { display: block; }

  @media (min-width: 640px) {
    .sm\\:inline { display: inline; }
    .sm\\:inline-flex { display: inline-flex; }
    .sm\\:block { display: block; }
    .sm\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .sm\\:grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }
    .sm\\:col-span-2 { grid-column: span 2 / span 2; }
    .sm\\:col-span-3 { grid-column: span 3 / span 3; }
    .sm\\:col-span-5 { grid-column: span 5 / span 5; }
    .sm\\:flex-nowrap { flex-wrap: nowrap; }
    .sm\\:flex-row { flex-direction: row; }
    .sm\\:items-center { align-items: center; }
    .sm\\:justify-between { justify-content: space-between; }
    .sm\\:px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
    .sm\\:p-6 { padding: 1.5rem; }
    .sm\\:p-7 { padding: 1.75rem; }
    .sm\\:p-8 { padding: 2rem; }
    .sm\\:py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .sm\\:py-14 { padding-top: 3.5rem; padding-bottom: 3.5rem; }
    .sm\\:py-20 { padding-top: 5rem; padding-bottom: 5rem; }
    .sm\\:text-sm { font-size: 0.875rem; line-height: 1.25rem; }
    .sm\\:text-base { font-size: 1rem; line-height: 1.5rem; }
    .sm\\:text-lg { font-size: 1.125rem; line-height: 1.75rem; }
    .sm\\:text-xl { font-size: 1.25rem; line-height: 1.75rem; }
    .sm\\:text-2xl { font-size: 1.5rem; line-height: 2rem; }
    .sm\\:text-4xl { font-size: 2.25rem; line-height: 2.5rem; }
    .sm\\:gap-3 { gap: 0.75rem; }
    .sm\\:gap-5 { gap: 1.25rem; }
    .sm\\:w-auto { width: auto; }
    .sm\\:w-11 { width: 2.75rem; } .sm\\:h-11 { height: 2.75rem; }
    .sm\\:h-20 { height: 5rem; }
    .sm\\:mt-3 { margin-top: 0.75rem; }
    .sm\\:mt-4 { margin-top: 1rem; }
    .sm\\:pt-3 { padding-top: 0.75rem; }
    .sm\\:text-\\[11px\\] { font-size: 11px; }
    .sm\\:text-\\[10px\\] { font-size: 10px; }
    .sm\\:text-xs { font-size: 0.75rem; line-height: 1rem; }
    .sm\\:w-4 { width: 1rem; } .sm\\:h-4 { height: 1rem; }
    .sm\\:px-3\\.5 { padding-left: 0.875rem; padding-right: 0.875rem; }
    .sm\\:px-4 { padding-left: 1rem; padding-right: 1rem; }
    .sm\\:p-4 { padding: 1rem; }
    .sm\\:max-w-none { max-width: none; }
  }

  @media (min-width: 768px) {
    .md\\:block { display: block; }
    .md\\:inline-flex { display: inline-flex; }
    .md\\:hidden { display: none; }
    .md\\:flex-row { flex-direction: row; }
    .md\\:items-center { align-items: center; }
    .md\\:justify-between { justify-content: space-between; }
    .md\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .md\\:pb-0 { padding-bottom: 0; }
    .md\\:bottom-5 { bottom: 1.25rem; }
  }

  @media (min-width: 1024px) {
    .lg\\:px-8 { padding-left: 2rem; padding-right: 2rem; }
    .lg\\:grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }
    .lg\\:col-span-5 { grid-column: span 5 / span 5; }
    .lg\\:col-span-7 { grid-column: span 7 / span 7; }
  }

  @media (min-width: 1280px) {
    .xl\\:grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
`;

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Kit Maquilhagem Profissional Luxo',
    category: 'Cosméticos',
    price: 1850,
    stock: 8,
    description: 'Paleta completa de sombras, pincéis macios e iluminador de longa duração.',
    image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=700&q=80',
    inStock: true,
  },
  {
    id: 'p2',
    name: 'Perfume Eau de Parfum 100ml',
    category: 'Perfumes',
    price: 2200,
    stock: 5,
    description: 'Fragrância elegante e marcante com notas florais e amadeiradas.',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=80',
    inStock: true,
  },
  {
    id: 'p3',
    name: 'Sérum Facial Vitamina C',
    category: 'Cuidados de Pele',
    price: 950,
    stock: 10,
    description: 'Hidratação profunda e luminosidade natural para o dia-a-dia.',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=700&q=80',
    inStock: true,
  },
  {
    id: 'p4',
    name: 'Conjunto de Blocos Criativos',
    category: 'Brinquedos',
    price: 1200,
    stock: 6,
    description: 'Brinquedo educativo com peças coloridas para estimular a criatividade.',
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=700&q=80',
    inStock: true,
  },
  {
    id: 'p5',
    name: 'Batom Matte Veludo',
    category: 'Cosméticos',
    price: 450,
    stock: 12,
    description: 'Acabamento aveludado, não resseca os lábios e dura horas.',
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=700&q=80',
    inStock: true,
  },
  {
    id: 'p6',
    name: 'Pelúcia Urso Clássico Grande',
    category: 'Brinquedos',
    price: 850,
    stock: 4,
    description: 'Super macio e antialérgico, ideal para oferecer em datas especiais.',
    image: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=700&q=80',
    inStock: true,
  },
];

// ==================== UTILITÁRIOS ====================

const STORAGE_KEYS = {
  settings: 'urbanshop_settings_v3',
  categories: 'urbanshop_categories_v3',
  products: 'urbanshop_products_v3',
  zones: 'urbanshop_zones_v3',
  orders: 'urbanshop_orders_v3',
  pendingOrders: 'urbanshop_pending_orders_v3',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatMT(value: number): string {
  return `${Math.round(value).toLocaleString('pt-PT')} MT`;
}

// NOVO: comprime fotos antes de guardar (evita encher o localStorage)
function compressImage(file: File, maxSize = 800, outType = 'image/jpeg', quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler a imagem.'));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new window.Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        if (outType === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL(outType, quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

// ==================== SUPABASE (REST) ====================

// @ts-ignore - os tipos do Vite podem nao estar instalados
const ENV_SUPABASE_URL: string | undefined = import.meta.env?.VITE_SUPABASE_URL;
// @ts-ignore - os tipos do Vite podem nao estar instalados
const ENV_SUPABASE_KEY: string | undefined = import.meta.env?.VITE_SUPABASE_ANON_KEY;

const SUPABASE_URL = (ENV_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (ENV_SUPABASE_KEY ?? '').trim();
const SUPABASE_ENABLED = /^https?:\/\//.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 0;

type SyncStatus = 'local' | 'syncing' | 'online' | 'offline';

const SYNC_LABELS: Record<SyncStatus, string> = {
  local: 'Modo local (Supabase não configurado)',
  syncing: 'A sincronizar com o Supabase...',
  online: 'Sincronizado com o Supabase',
  offline: 'Sem ligação ao Supabase — a usar dados locais',
};

interface SettingsRow {
  id: string;
  store_name: string | null;
  slogan: string | null;
  whatsapp_number: string | null;
  logo_url: string | null;
  theme: string | null;
}

interface CategoryRow {
  name: string;
}

interface ProductRow {
  id: string;
  name: string;
  category: string;
  price: number | string;
  stock: number | string;
  description: string | null;
  image: string | null;
  in_stock: boolean | null;
}

interface ZoneRow {
  id: string;
  name: string;
  fee: number | string;
  estimated_time: string | null;
}

interface OrderRow {
  id: string;
  created_at: string;
  customer_name: string | null;
  customer_phone: string | null;
  zone_name: string | null;
  delivery_fee: number | string | null;
  items: Order['items'] | null;
  subtotal: number | string | null;
  total: number | string | null;
  payment_method: string | null;
  status: string | null;
}

const PAYMENT_METHODS: PaymentMethod[] = ['cash', 'mpesa', 'emola', 'mkesh'];
const ORDER_STATUSES: OrderStatus[] = ['Pendente', 'Confirmada', 'Em Entrega', 'Entregue', 'Cancelada'];

function isTheme(value: string | null | undefined): value is StoreTheme {
  return value === 'classic' || value === 'warm' || value === 'dark';
}

function sbHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
  // As chaves antigas (JWT) vao tambem em Authorization; as novas "sb_publishable_" nao.
  if (SUPABASE_ANON_KEY.split('.').length === 3) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

async function sbFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, signal: controller.signal });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Supabase ${res.status}: ${detail.slice(0, 200)}`);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function sbSelect<T>(table: string, query = 'select=*'): Promise<T[]> {
  const res = await sbFetch(`${table}?${query}`, { headers: sbHeaders() });
  return (await res.json()) as T[];
}

async function sbUpsert(table: string, rows: Record<string, unknown>[], onConflict: string): Promise<void> {
  if (rows.length === 0) return;
  await sbFetch(`${table}?on_conflict=${encodeURIComponent(onConflict)}`, {
    method: 'POST',
    headers: sbHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify(rows),
  });
}

async function sbDelete(table: string, column: string, value: string): Promise<void> {
  await sbFetch(`${table}?${column}=eq.${encodeURIComponent(value)}`, {
    method: 'DELETE',
    headers: sbHeaders({ Prefer: 'return=minimal' }),
  });
}

// A palavra-passe de administrador NAO vai para o Supabase (a tabela e legivel com a chave publica).
function settingsToRow(s: StoreSettings): Record<string, unknown> {
  return {
    id: 'main',
    store_name: s.storeName,
    slogan: s.slogan,
    whatsapp_number: s.whatsappNumber,
    logo_url: s.logoUrl,
    theme: s.theme ?? 'classic',
  };
}

function mergeRemoteSettings(prev: StoreSettings, row: SettingsRow): StoreSettings {
  return {
    ...prev,
    storeName: row.store_name || prev.storeName,
    slogan: row.slogan || prev.slogan,
    whatsappNumber: row.whatsapp_number || prev.whatsappNumber,
    logoUrl: row.logo_url ?? '',
    theme: isTheme(row.theme) ? row.theme : prev.theme,
  };
}

function productToRow(p: Product): Record<string, unknown> {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    stock: p.stock,
    description: p.description,
    image: p.image,
    in_stock: p.inStock && p.stock > 0,
  };
}

function rowToProduct(r: ProductRow): Product {
  const stock = Math.max(0, Math.floor(Number(r.stock) || 0));
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    price: Number(r.price) || 0,
    stock,
    description: r.description ?? '',
    image: r.image ?? '',
    inStock: (r.in_stock ?? true) && stock > 0,
  };
}

function zoneToRow(z: DeliveryZone): Record<string, unknown> {
  return { id: z.id, name: z.name, fee: z.fee, estimated_time: z.estimatedTime };
}

function rowToZone(r: ZoneRow): DeliveryZone {
  return {
    id: r.id,
    name: r.name,
    fee: Number(r.fee) || 0,
    estimatedTime: r.estimated_time ?? '',
  };
}

function orderToRow(o: Order): Record<string, unknown> {
  const validDate = !Number.isNaN(Date.parse(o.createdAt));
  return {
    id: o.id,
    created_at: validDate ? new Date(o.createdAt).toISOString() : new Date().toISOString(),
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    zone_name: o.zoneName,
    delivery_fee: o.deliveryFee,
    items: o.items,
    subtotal: o.subtotal,
    total: o.total,
    payment_method: o.paymentMethod,
    status: o.status,
  };
}

function rowToOrder(r: OrderRow): Order {
  const method = PAYMENT_METHODS.find((m) => m === r.payment_method) ?? 'cash';
  const status = ORDER_STATUSES.find((s) => s === r.status) ?? 'Pendente';
  return {
    id: r.id,
    createdAt: r.created_at,
    customerName: r.customer_name ?? '',
    customerPhone: r.customer_phone ?? '',
    zoneName: r.zone_name ?? '',
    deliveryFee: Number(r.delivery_fee) || 0,
    items: Array.isArray(r.items) ? r.items : [],
    subtotal: Number(r.subtotal) || 0,
    total: Number(r.total) || 0,
    paymentMethod: method,
    status,
  };
}

function snapMap<T>(
  rows: T[],
  getKey: (item: T) => string,
  toRow: (item: T) => Record<string, unknown>
): Map<string, string> {
  const map = new Map<string, string>();
  rows.forEach((item) => map.set(getKey(item), JSON.stringify(toRow(item))));
  return map;
}

function formatOrderDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('pt-PT');
}

function getPaymentLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cash':
      return 'Cash (Dinheiro na Entrega)';
    case 'mpesa':
      return 'M-Pesa (Demo PaySuite)';
    case 'emola':
      return 'e-Mola (Demo PaySuite)';
    case 'mkesh':
      return 'mKesh (Demo PaySuite)';
  }
}

function buildWhatsAppMessage(order: Order): string {
  const itemsText = order.items
    .map((item) => `• ${item.quantity}x ${item.name} — ${formatMT(item.price * item.quantity)}`)
    .join('\n');

  return [
    `*NOVA ENCOMENDA - URBANSHOP*`,
    `Nº Encomenda: *${order.id}*`,
    `Cliente: ${order.customerName}`,
    `Telefone: ${order.customerPhone}`,
    `Zona (Matola): ${order.zoneName}`,
    ``,
    `*Produtos:*`,
    itemsText,
    ``,
    `Subtotal: ${formatMT(order.subtotal)}`,
    `Entrega: ${formatMT(order.deliveryFee)}`,
    `*TOTAL: ${formatMT(order.total)}*`,
    `Pagamento: ${getPaymentLabel(order.paymentMethod)}`,
    `Estado: ${order.status}`,
  ].join('\n');
}

function openWhatsAppOrder(whatsappNumber: string, order: Order) {
  const digits = whatsappNumber.replace(/\D/g, '');
  const fullNumber = digits.startsWith('258') ? digits : `258${digits}`;
  const url = `https://wa.me/${fullNumber}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ==================== COMPONENTE PRINCIPAL ====================

export default function App() {
  const [settings, setSettings] = useState<StoreSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadFromStorage<Partial<StoreSettings>>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  }));
  const [categories, setCategories] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.categories, DEFAULT_CATEGORIES)
  );
  const [products, setProducts] = useState<Product[]>(() => {
    const loaded = loadFromStorage<Product[]>(STORAGE_KEYS.products, DEFAULT_PRODUCTS);
    return loaded.map((p) => {
      const normalizedStock =
        typeof p.stock === 'number' ? Math.max(0, Math.floor(p.stock)) : p.inStock === false ? 0 : 5;
      return {
        ...p,
        stock: normalizedStock,
        inStock: normalizedStock > 0,
      };
    });
  });
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(() =>
    loadFromStorage(STORAGE_KEYS.zones, DEFAULT_DELIVERY_ZONES)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage(STORAGE_KEYS.orders, [])
  );

  // Navegação e UI
  const [view, setView] = useState<'store' | 'checkout' | 'confirmation' | 'admin-login' | 'admin'>('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Carrinho
  const [cart, setCart] = useState<CartItem[]>([]);

  // Checkout
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState(deliveryZones[0]?.id ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const idempotencyRef = useRef<string | null>(null);

  // Admin Login & Tabs
  const [passwordInput, setPasswordInput] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<'products' | 'categories' | 'delivery' | 'orders'>('products');

  // Referências de UI
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const storageWarnedRef = useRef(false);

  // Supabase: estado de sincronizacao e referencias
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(SUPABASE_ENABLED ? 'syncing' : 'local');
  const [syncTick, setSyncTick] = useState(0);
  const readyRef = useRef(false);
  const dirtyRef = useRef(false);
  const pendingRef = useRef(0);
  const settingsSnapRef = useRef('');
  const categorySnapRef = useRef<Map<string, string>>(new Map());
  const productSnapRef = useRef<Map<string, string>>(new Map());
  const zoneSnapRef = useRef<Map<string, string>>(new Map());
  const initialRef = useRef({ settings, categories, products, zones: deliveryZones });
  const settingsRef = useRef(settings);
  const ordersRef = useRef(orders);
  const viewRef = useRef(view);
  settingsRef.current = settings;
  ordersRef.current = orders;
  viewRef.current = view;

  // Admin: Alteração de Palavra-passe
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [passwordChangeMsg, setPasswordChangeMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  // Admin: Logo URL temporário
  const [editLogoUrl, setEditLogoUrl] = useState(settings.logoUrl);

  // Admin: Formulário de Produto
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState(categories[0] ?? 'Cosméticos');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('5');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodInStock, setProdInStock] = useState(true);
  const [prodError, setProdError] = useState<string | null>(null);

  // Admin: Categorias
  const [newCategoryName, setNewCategoryName] = useState('');

  // Admin: Bairros & Loja
  const [editSlogan, setEditSlogan] = useState(settings.slogan);
  const [editWhatsapp, setEditWhatsapp] = useState(settings.whatsappNumber);
  const [editTheme, setEditTheme] = useState<StoreTheme>(settings.theme ?? 'classic');
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('60');
  const [newZoneTime, setNewZoneTime] = useState('45 - 60 min');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((prev) => (prev === msg ? null : prev)), 2800);
  };

  // Gravar no localStorage, avisando se a memória do navegador estiver cheia
  const persist = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      if (!storageWarnedRef.current) {
        storageWarnedRef.current = true;
        showToast('Memória do navegador cheia! Use fotos mais pequenas ou URLs.');
      }
    }
  };

  useEffect(() => {
    persist(STORAGE_KEYS.settings, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  useEffect(() => {
    persist(STORAGE_KEYS.categories, categories);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  useEffect(() => {
    persist(STORAGE_KEYS.products, products);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  useEffect(() => {
    persist(STORAGE_KEYS.zones, deliveryZones);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliveryZones]);

  useEffect(() => {
    persist(STORAGE_KEYS.orders, orders);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  // ==================== SINCRONIZACAO COM SUPABASE ====================

  const reportOk = () => {
    dirtyRef.current = false;
    setSyncStatus('online');
  };

  const reportFail = () => {
    dirtyRef.current = true;
    setSyncStatus('offline');
  };

  async function syncTable<T>(
    table: string,
    keyCol: string,
    rows: T[],
    getKey: (item: T) => string,
    toRow: (item: T) => Record<string, unknown>,
    snap: { current: Map<string, string> }
  ): Promise<void> {
    if (!SUPABASE_ENABLED || !readyRef.current) return;
    const next = new Map<string, string>();
    const upserts: Record<string, unknown>[] = [];
    for (const item of rows) {
      const row = toRow(item);
      const key = getKey(item);
      const serialized = JSON.stringify(row);
      next.set(key, serialized);
      if (snap.current.get(key) !== serialized) upserts.push(row);
    }
    const removed = Array.from(snap.current.keys()).filter((k) => !next.has(k));
    if (upserts.length === 0 && removed.length === 0) return;

    pendingRef.current += 1;
    setSyncStatus('syncing');
    try {
      await sbUpsert(table, upserts, keyCol);
      for (const key of removed) {
        await sbDelete(table, keyCol, key);
      }
      snap.current = next;
      reportOk();
    } catch (err) {
      console.warn(`Falha ao sincronizar ${table}:`, err);
      reportFail();
    } finally {
      pendingRef.current -= 1;
    }
  }

  const queuePendingOrder = (orderId: string) => {
    const ids = loadFromStorage<string[]>(STORAGE_KEYS.pendingOrders, []);
    if (ids.includes(orderId)) return;
    try {
      localStorage.setItem(STORAGE_KEYS.pendingOrders, JSON.stringify([...ids, orderId]));
    } catch {
      // Ignora falhas de acesso ao localStorage
    }
  };

  const pushOrderRemote = async (order: Order): Promise<void> => {
    if (!SUPABASE_ENABLED) return;
    try {
      await sbUpsert('store_orders', [orderToRow(order)], 'id');
    } catch (err) {
      console.warn('Falha ao enviar encomenda para o Supabase:', err);
      queuePendingOrder(order.id);
      reportFail();
    }
  };

  const loadRemoteOrders = async (): Promise<void> => {
    if (!SUPABASE_ENABLED || !readyRef.current) return;
    try {
      const rows = await sbSelect<OrderRow>('store_orders', 'select=*&order=created_at.desc&limit=500');
      const remote = rows.map(rowToOrder);
      setOrders((prev) => {
        const remoteIds = new Set(remote.map((o) => o.id));
        const localOnly = prev.filter((o) => !remoteIds.has(o.id));
        return [...remote, ...localOnly];
      });
    } catch (err) {
      console.warn('Falha ao carregar encomendas do Supabase:', err);
    }
  };

  const loadRemote = async (isFirst: boolean): Promise<void> => {
    if (!SUPABASE_ENABLED) return;
    try {
      const [sRows, cRows, pRows, zRows] = await Promise.all([
        sbSelect<SettingsRow>('store_settings', 'select=*&id=eq.main'),
        sbSelect<CategoryRow>('store_categories', 'select=name&order=name.asc'),
        sbSelect<ProductRow>('store_products', 'select=*&order=name.asc'),
        sbSelect<ZoneRow>('store_zones', 'select=*&order=fee.asc'),
      ]);

      const init = initialRef.current;
      let cats = cRows.map((r) => r.name);
      let prods = pRows.map(rowToProduct);
      let zones = zRows.map(rowToZone);
      const settingsRow: SettingsRow | null = sRows[0] ?? null;

      // Primeiro arranque (sem linha "main"): semear as tabelas vazias. A linha "main" e gravada por ultimo.
      if (!settingsRow) {
        if (cats.length === 0) {
          await sbUpsert('store_categories', init.categories.map((name) => ({ name })), 'name');
          cats = [...init.categories];
        }
        if (prods.length === 0) {
          await sbUpsert('store_products', init.products.map(productToRow), 'id');
          prods = init.products.map((p) => ({ ...p }));
        }
        if (zones.length === 0) {
          await sbUpsert('store_zones', init.zones.map(zoneToRow), 'id');
          zones = init.zones.map((z) => ({ ...z }));
        }
        await sbUpsert('store_settings', [settingsToRow(init.settings)], 'id');
      }

      // Nao sobrepor alteracoes locais ainda por enviar
      if (!isFirst && (pendingRef.current > 0 || dirtyRef.current)) return;

      const merged = settingsRow ? mergeRemoteSettings(settingsRef.current, settingsRow) : settingsRef.current;
      categorySnapRef.current = snapMap(cats, (c) => c, (c) => ({ name: c }));
      productSnapRef.current = snapMap(prods, (p) => p.id, productToRow);
      zoneSnapRef.current = snapMap(zones, (z) => z.id, zoneToRow);
      settingsSnapRef.current = JSON.stringify(settingsToRow(merged));

      setCategories(cats);
      setProducts(prods);
      setDeliveryZones(zones.length > 0 ? zones : init.zones);
      setSettings(merged);
      readyRef.current = true;
      reportOk();

      // Reenviar encomendas que ficaram por enviar (sem ligacao)
      const pendingIds = loadFromStorage<string[]>(STORAGE_KEYS.pendingOrders, []);
      if (pendingIds.length > 0) {
        const toSend = ordersRef.current.filter((o) => pendingIds.includes(o.id));
        try {
          await sbUpsert('store_orders', toSend.map(orderToRow), 'id');
          localStorage.setItem(STORAGE_KEYS.pendingOrders, '[]');
        } catch {
          // Tenta de novo no proximo ciclo
        }
      }
      if (viewRef.current === 'admin') await loadRemoteOrders();
    } catch (err) {
      console.warn('Supabase indisponivel, a usar dados locais:', err);
      reportFail();
    }
  };

  // Carregamento inicial + actualizacao periodica
  useEffect(() => {
    if (!SUPABASE_ENABLED) return;
    void loadRemote(true);
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (dirtyRef.current) setSyncTick((t) => t + 1);
      if (pendingRef.current > 0) return;
      void loadRemote(false);
      if (viewRef.current === 'admin') void loadRemoteOrders();
    }, 45000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ao entrar no painel admin, carregar as encomendas
  useEffect(() => {
    if (view === 'admin') void loadRemoteOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  useEffect(() => {
    if (!SUPABASE_ENABLED || !readyRef.current) return;
    const row = settingsToRow(settings);
    const serialized = JSON.stringify(row);
    if (serialized === settingsSnapRef.current) return;
    pendingRef.current += 1;
    setSyncStatus('syncing');
    sbUpsert('store_settings', [row], 'id')
      .then(() => {
        settingsSnapRef.current = serialized;
        reportOk();
      })
      .catch((err) => {
        console.warn('Falha ao sincronizar store_settings:', err);
        reportFail();
      })
      .finally(() => {
        pendingRef.current -= 1;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, syncTick]);

  useEffect(() => {
    void syncTable('store_categories', 'name', categories, (c) => c, (c) => ({ name: c }), categorySnapRef);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, syncTick]);

  useEffect(() => {
    void syncTable('store_products', 'id', products, (p) => p.id, productToRow, productSnapRef);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, syncTick]);

  useEffect(() => {
    void syncTable('store_zones', 'id', deliveryZones, (z) => z.id, zoneToRow, zoneSnapRef);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliveryZones, syncTick]);

  useEffect(() => {
    if (deliveryZones.length > 0 && !deliveryZones.some((z) => z.id === selectedZoneId)) {
      setSelectedZoneId(deliveryZones[0].id);
    }
  }, [deliveryZones, selectedZoneId]);

  useEffect(() => {
    if (selectedCategory !== 'Todos' && !categories.includes(selectedCategory)) {
      setSelectedCategory('Todos');
    }
  }, [categories, selectedCategory]);

  // CORRIGIDO: só corre ao entrar no painel (antes repunha os campos a cada alteração de settings)
  useEffect(() => {
    if (view === 'admin') {
      setEditSlogan(settings.slogan);
      setEditWhatsapp(settings.whatsappNumber);
      setEditTheme(settings.theme ?? 'classic');
      setEditLogoUrl(settings.logoUrl || '');
      if (categories.length > 0 && !categories.includes(prodCategory)) {
        setProdCategory(categories[0]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const availableProducts = useMemo(
    () => products.filter((p) => p.inStock && Number(p.stock) > 0),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availableProducts.filter((p) => {
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [availableProducts, selectedCategory, searchQuery]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const selectedZone = useMemo(
    () => deliveryZones.find((z) => z.id === selectedZoneId) ?? deliveryZones[0],
    [deliveryZones, selectedZoneId]
  );

  const deliveryFee = selectedZone ? selectedZone.fee : 0;
  const orderTotal = subtotal + deliveryFee;

  // ==================== LÓGICA DO CARRINHO ====================

  const addToCart = (product: Product) => {
    const currentProduct = products.find((p) => p.id === product.id) ?? product;
    const maxStock = Math.max(0, Number(currentProduct.stock || 0));
    if (!currentProduct.inStock || maxStock <= 0) {
      showToast('Este produto está esgotado.');
      return;
    }

    const existing = cart.find((item) => item.product.id === product.id);
    const currentQty = existing ? existing.quantity : 0;
    if (currentQty + 1 > maxStock) {
      showToast(`Apenas ${maxStock} unidade(s) em stock.`);
      return;
    }

    setCart((prev) => {
      const found = prev.find((item) => item.product.id === product.id);
      if (found) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { product: currentProduct, quantity: Math.min(maxStock, item.quantity + 1) }
            : item
        );
      }
      return [...prev, { product: currentProduct, quantity: 1 }];
    });
    showToast(`${currentProduct.name} adicionado!`);
  };

  // CORRIGIDO: o toast já não é chamado dentro do setCart
  const updateCartQuantity = (productId: string, delta: number) => {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;
    const currentProduct = products.find((p) => p.id === productId);
    const maxStock = currentProduct ? Math.max(0, Number(currentProduct.stock || 0)) : 0;
    const nextQty = item.quantity + delta;

    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }
    if (delta > 0 && nextQty > maxStock) {
      showToast(`Stock máximo disponível: ${maxStock} un.`);
    }
    const finalQty = Math.min(maxStock, nextQty);
    if (finalQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { product: currentProduct ?? i.product, quantity: finalQty }
          : i
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const goToCheckout = () => {
    if (cart.length === 0) return;
    idempotencyRef.current = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setCheckoutError(null);
    setIsCartOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ==================== LÓGICA DO CHECKOUT ====================

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingOrder) return;

    setCheckoutError(null);
    const nameClean = customerName.trim();
    const phoneDigits = customerPhone.replace(/\D/g, '');

    if (nameClean.length < 2) {
      setCheckoutError('Por favor, introduza o seu nome completo.');
      return;
    }

    if (!/^(82|83|84|85|86|87)\d{7}$/.test(phoneDigits)) {
      setCheckoutError('Introduza um número moçambicano válido (ex: 841234567 ou 877929645).');
      return;
    }

    if (!selectedZone) {
      setCheckoutError('Por favor, seleccione o seu bairro na Matola.');
      return;
    }

    if (cart.length === 0) {
      setCheckoutError('O seu carrinho está vazio.');
      return;
    }

    setIsSubmittingOrder(true);
    try {
      // Com Supabase: confirmar o stock mais recente antes de aceitar a encomenda
      let baseProducts = products;
      if (SUPABASE_ENABLED && readyRef.current) {
        try {
          const rows = await sbSelect<ProductRow>('store_products', 'select=*');
          baseProducts = rows.map(rowToProduct);
          productSnapRef.current = snapMap(baseProducts, (p) => p.id, productToRow);
          setProducts(baseProducts);
        } catch {
          baseProducts = products;
        }
      }

      for (const item of cart) {
        const latestProduct = baseProducts.find((p) => p.id === item.product.id);
        const avail = latestProduct ? Math.max(0, Number(latestProduct.stock || 0)) : 0;
        if (!latestProduct || !latestProduct.inStock || avail <= 0 || item.quantity > avail) {
          setCheckoutError(
            `Stock insuficiente para "${item.product.name}". Disponível: ${avail} unidade(s).`
          );
          return;
        }
      }

      const currentKey = idempotencyRef.current ?? `${Date.now()}`;
      const alreadyExists = orders.find((o) => o.idempotencyKey === currentKey);
      if (alreadyExists) {
        setLastOrder(alreadyExists);
        setView('confirmation');
        return;
      }

      const orderNumber = `US-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 90)}`;

      const newOrder: Order = {
        id: orderNumber,
        createdAt: new Date().toISOString(),
        customerName: nameClean,
        customerPhone: phoneDigits,
        zoneName: selectedZone.name,
        deliveryFee: selectedZone.fee,
        items: cart.map((c) => ({
          productId: c.product.id,
          name: c.product.name,
          price: c.product.price,
          quantity: c.quantity,
        })),
        subtotal,
        total: subtotal + selectedZone.fee,
        paymentMethod,
        status: 'Pendente',
        idempotencyKey: currentKey,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setProducts(
        baseProducts.map((prod) => {
          const bought = cart.find((c) => c.product.id === prod.id);
          if (!bought) return prod;
          const nextStock = Math.max(0, Number(prod.stock || 0) - bought.quantity);
          return {
            ...prod,
            stock: nextStock,
            inStock: nextStock > 0,
          };
        })
      );
      void pushOrderRemote(newOrder);
      setLastOrder(newOrder);
      setCart([]);
      setView('confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // ==================== LÓGICA DO PAINEL ADMIN ====================

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPassword = settings.adminPassword || DEFAULT_SETTINGS.adminPassword;
    if (passwordInput === expectedPassword) {
      setPasswordInput('');
      setLoginError(null);
      setShowLoginPassword(false);
      setView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setLoginError('Palavra-passe incorrecta. Tente novamente.');
    }
  };

  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Por favor, seleccione uma imagem válida para o logo.');
      return;
    }
    try {
      const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const dataUrl = await compressImage(file, 400, outType, 0.8);
      setEditLogoUrl(dataUrl);
      setSettings((prev) => ({ ...prev, logoUrl: dataUrl }));
      showToast('Logo actualizado com sucesso!');
    } catch {
      showToast('Não foi possível carregar o logo.');
    }
  };

  const handleRestoreDefaultLogo = () => {
    setEditLogoUrl('');
    setSettings((prev) => ({ ...prev, logoUrl: '' }));
    if (logoFileInputRef.current) logoFileInputRef.current.value = '';
    showToast('Logo padrão restaurado (monograma U).');
  };

  const handleSaveLogoUrl = () => {
    setSettings((prev) => ({ ...prev, logoUrl: editLogoUrl.trim() }));
    showToast('URL do logo guardado!');
  };

  const handleChangeAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeMsg(null);
    const expectedPassword = settings.adminPassword || DEFAULT_SETTINGS.adminPassword;

    if (currentPasswordInput !== expectedPassword) {
      setPasswordChangeMsg({ type: 'error', text: 'A palavra-passe actual está incorrecta.' });
      return;
    }
    if (newPasswordInput.length < 6) {
      setPasswordChangeMsg({ type: 'error', text: 'A nova palavra-passe deve ter pelo menos 6 caracteres.' });
      return;
    }
    if (!/[a-zA-Z]/.test(newPasswordInput) || !/\d/.test(newPasswordInput)) {
      setPasswordChangeMsg({ type: 'error', text: 'A nova palavra-passe deve conter letras e números.' });
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordChangeMsg({ type: 'error', text: 'A confirmação não coincide com a nova palavra-passe.' });
      return;
    }

    setSettings((prev) => ({ ...prev, adminPassword: newPasswordInput }));
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    setPasswordChangeMsg({ type: 'success', text: 'Palavra-passe alterada com sucesso!' });
    showToast('Palavra-passe de administrador actualizada!');
  };

  const handleFocusSearchMobile = () => {
    setView('store');
    setTimeout(() => {
      searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      searchInputRef.current?.focus();
    }, 100);
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory(categories[0] ?? 'Cosméticos');
    setProdPrice('');
    setProdStock('5');
    setProdDescription('');
    setProdImage('');
    setProdInStock(true);
    setProdError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProdError('Seleccione uma imagem válida (JPG, PNG, WEBP).');
      return;
    }
    try {
      const dataUrl = await compressImage(file, 800, 'image/jpeg', 0.75);
      setProdImage(dataUrl);
      setProdError(null);
    } catch {
      setProdError('Não foi possível carregar a imagem.');
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setProdError(null);
    const parsedPrice = Number(prodPrice);
    const parsedStock = Math.max(0, Math.floor(Number(prodStock || 0)));

    if (prodName.trim().length < 2) {
      setProdError('Indique o nome do produto.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setProdError('Indique um preço válido em MT.');
      return;
    }

    const finalImage =
      prodImage.trim() ||
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=700&q=80';

    if (editingProductId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? {
                ...p,
                name: prodName.trim(),
                category: prodCategory,
                price: parsedPrice,
                stock: parsedStock,
                description: prodDescription.trim() || 'Produto disponível na URBANSHOP.',
                image: finalImage,
                inStock: prodInStock && parsedStock > 0,
              }
            : p
        )
      );
      // CORRIGIDO: só afecta o produto editado (antes esvaziava o carrinho todo)
      setCart((prev) =>
        prev
          .map((c) =>
            c.product.id === editingProductId
              ? {
                  product: {
                    ...c.product,
                    name: prodName.trim(),
                    category: prodCategory,
                    price: parsedPrice,
                    stock: parsedStock,
                    image: finalImage,
                  },
                  quantity: Math.min(c.quantity, parsedStock),
                }
              : c
          )
          .filter(
            (c) =>
              c.quantity > 0 &&
              (c.product.id !== editingProductId || (parsedStock > 0 && prodInStock))
          )
      );
      showToast(
        !prodInStock || parsedStock === 0
          ? 'Produto ocultado da loja.'
          : 'Produto e stock actualizados!'
      );
    } else {
      const newProd: Product = {
        id: `p-${Date.now()}`,
        name: prodName.trim(),
        category: prodCategory,
        price: parsedPrice,
        stock: parsedStock,
        description: prodDescription.trim() || 'Produto disponível na URBANSHOP.',
        image: finalImage,
        inStock: prodInStock && parsedStock > 0,
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast('Novo produto adicionado!');
    }
    resetProductForm();
  };

  const handleAdjustProductStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextStock = Math.max(0, Number(p.stock || 0) + delta);
        return {
          ...p,
          stock: nextStock,
          inStock: nextStock > 0,
        };
      })
    );
    const target = products.find((p) => p.id === productId);
    if (target && Math.max(0, Number(target.stock || 0) + delta) === 0) {
      showToast(`"${target.name}" chegou a 0 e saiu da loja.`);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdCategory(product.category);
    setProdPrice(String(product.price));
    setProdStock(String(product.stock ?? 0));
    setProdDescription(product.description);
    setProdImage(product.image);
    setProdInStock(Boolean(product.inStock) && Number(product.stock ?? 0) > 0);
    setProdError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.product.id !== id));
    showToast('Produto eliminado.');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      showToast('Essa categoria já existe.');
      return;
    }
    setCategories((prev) => [...prev, clean]);
    setNewCategoryName('');
    showToast(`Categoria "${clean}" adicionada!`);
  };

  // CORRIGIDO: não deixa eliminar categorias que ainda têm produtos
  const handleDeleteCategory = (cat: string) => {
    const inUse = products.filter((p) => p.category === cat).length;
    if (inUse > 0) {
      showToast(`Não pode eliminar "${cat}": tem ${inUse} produto(s).`);
      return;
    }
    setCategories((prev) => prev.filter((c) => c !== cat));
    showToast(`Categoria "${cat}" eliminada.`);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = editWhatsapp.replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      showToast('Número de WhatsApp inválido.');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      slogan: editSlogan.trim() || DEFAULT_SETTINGS.slogan,
      whatsappNumber: cleanPhone,
      theme: editTheme,
    }));
    showToast('Configurações e tonalidade guardadas!');
  };

  const handleAddZone = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newZoneName.trim();
    const feeNum = Math.max(0, Number(newZoneFee || 0));
    if (!cleanName) return;
    setDeliveryZones((prev) => [
      ...prev,
      {
        id: `zone-${Date.now()}`,
        name: cleanName,
        fee: feeNum,
        estimatedTime: newZoneTime.trim() || '45 - 60 min',
      },
    ]);
    setNewZoneName('');
    showToast(`Bairro "${cleanName}" adicionado!`);
  };

  const handleUpdateZoneFee = (zoneId: string, rawFee: string) => {
    const feeNum = Math.max(0, Number(rawFee || 0));
    setDeliveryZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, fee: feeNum } : z))
    );
  };

  const handleDeleteZone = (zoneId: string) => {
    if (deliveryZones.length <= 1) {
      showToast('Tem de existir pelo menos um bairro.');
      return;
    }
    setDeliveryZones((prev) => prev.filter((z) => z.id !== zoneId));
    showToast('Bairro removido.');
  };

  // Devolve o stock ao cancelar (e retira de novo se a encomenda for reactivada)
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === status) return;

    const wasCancelled = target.status === 'Cancelada';
    const willCancel = status === 'Cancelada';

    if (wasCancelled !== willCancel) {
      const sign = willCancel ? 1 : -1;
      setProducts((prev) =>
        prev.map((p) => {
          const line = target.items.find((i) => i.productId === p.id);
          if (!line) return p;
          const next = Math.max(0, Number(p.stock || 0) + sign * line.quantity);
          return { ...p, stock: next, inStock: next > 0 };
        })
      );
    }

    const updated: Order = { ...target, status };
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    void pushOrderRemote(updated);
    showToast(
      willCancel
        ? 'Encomenda cancelada e stock devolvido.'
        : `Estado da encomenda actualizado para "${status}".`
    );
  };

  const activeTheme: StoreTheme = settings.theme ?? 'classic';

  const themeClasses = useMemo(() => {
    if (activeTheme === 'dark') {
      return {
        page: 'bg-[#0B1320] text-slate-100',
        card: 'bg-[#121E33] text-slate-100 border-[#233554]',
        softBox: 'bg-[#0E1829] text-slate-200 border-[#233554]',
        input: 'bg-[#0E1829] text-white border-[#2E4369]',
        title: 'text-white',
        muted: 'text-slate-300',
        subMuted: 'text-slate-400',
        divider: 'border-[#233554]',
      };
    }
    if (activeTheme === 'warm') {
      return {
        page: 'bg-[#F5EFE6] text-[#0A192F]',
        card: 'bg-[#FFFDF9] text-[#0A192F] border-[#E5D9C5]',
        softBox: 'bg-[#F7F1E7] text-[#0A192F] border-[#E5D9C5]',
        input: 'bg-[#FFFDF9] text-[#0A192F] border-[#D6C7AE]',
        title: 'text-[#0A192F]',
        muted: 'text-slate-700',
        subMuted: 'text-slate-600',
        divider: 'border-[#E5D9C5]',
      };
    }
    return {
      page: 'bg-slate-50 text-[#0A192F]',
      card: 'bg-white text-[#0A192F] border-slate-200',
      softBox: 'bg-slate-100 text-[#0A192F] border-slate-200',
      input: 'bg-white text-[#0A192F] border-slate-300',
      title: 'text-[#0A192F]',
      muted: 'text-slate-700',
      subMuted: 'text-slate-500',
      divider: 'border-slate-200',
    };
  }, [activeTheme]);

  // ==================== RENDERIZAÇÃO ====================

  return (
    <div className={`min-h-screen flex flex-col pb-20 md:pb-0 ${themeClasses.page}`}>
      <style>{STORE_STYLES}</style>

      {/* Barra superior exclusiva para Matola */}
      <div className="bg-[#071222] text-slate-200 text-[11px] sm:text-xs py-1.5 px-4 border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-2 text-center">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>
              Entregas exclusivas na <strong className="text-white">Cidade da Matola</strong> (taxa conforme a zona)
            </span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-300">
            <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
            WhatsApp: <strong className="text-white">{settings.whatsappNumber}</strong>
          </span>
        </div>
      </div>

      {/* Cabeçalho Principal */}
      <header className="sticky top-0 z-30 bg-[#0A192F] text-white shadow-lg border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-20 flex items-center justify-between gap-2 sm:gap-3 mobile-compact-header">
          <button
            type="button"
            onClick={() => setView('store')}
            className="flex items-center gap-2 sm:gap-3 text-left min-w-0"
            style={{ background: 'transparent', border: 'none', color: 'inherit', padding: 0 }}
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.storeName}
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl object-cover border-2 border-[#D4AF37] shadow-md shrink-0 bg-white"
              />
            ) : (
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-r flex items-center justify-center shadow-md shrink-0">
                <span className="text-lg sm:text-xl font-black text-[#0A192F] leading-none">U</span>
              </div>
            )}
            <div className="min-w-0">
              <h1
                className="text-base sm:text-xl font-extrabold tracking-wider leading-none text-white truncate"
                style={{ margin: 0 }}
              >
                URBAN<span className="text-[#D4AF37]">SHOP</span>
              </h1>
              <p
                className="text-[10px] sm:text-[11px] text-slate-300 tracking-wide mt-0.5 truncate max-w-[165px] sm:max-w-none"
                style={{ margin: 0 }}
              >
                {settings.slogan}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setView(view === 'admin' ? 'store' : 'admin-login')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-600 text-xs font-semibold text-slate-200"
              style={{ background: 'transparent' }}
            >
              <Settings className="w-4 h-4" />
              <span>{view === 'admin' ? 'Ver Loja' : 'Admin'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-xs sm:text-sm shadow-md"
              style={{ border: 'none' }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Carrinho</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#0A192F] text-[#D4AF37] text-[11px] font-black flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1">
        {view === 'store' && (
          <>
            <section className="bg-gradient-to-br text-white border-b border-[#D4AF37]/20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 mobile-hero">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0F2342] border border-[#D4AF37] text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider mb-3">
                    Sem registo • Encomenda rápida
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight mobile-hero-title" style={{ margin: 0 }}>
                    A sua loja de confiança na <span className="text-[#D4AF37]">Matola</span>
                  </h2>
                  <p className="text-xs sm:text-base text-slate-300 mt-2 sm:mt-3">
                    {settings.slogan}. Escolha os seus produtos, pague em Cash ou carteira móvel e receba na sua porta.
                  </p>
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md" style={{ marginLeft: 0 }}>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pesquisar produtos..."
                    className={`w-full pl-10 pr-9 py-2.5 rounded-xl border text-sm shadow-sm ${themeClasses.input}`}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-slate-400 p-1 absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ background: 'transparent', border: 'none' }}
                      aria-label="Limpar pesquisa"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['Todos', ...categories].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                        selectedCategory === cat
                          ? 'bg-[#0A192F] text-[#D4AF37] shadow-sm'
                          : `${themeClasses.card} ${themeClasses.muted} border`
                      }`}
                      style={selectedCategory === cat ? { border: 'none' } : undefined}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 pb-10">
              {filteredProducts.length === 0 ? (
                <div className={`rounded-2xl border p-10 text-center ${themeClasses.card}`}>
                  <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <h3 className={`font-bold ${themeClasses.title}`}>Nenhum produto encontrado</h3>
                  <p className={`text-sm mt-1 ${themeClasses.subMuted}`}>
                    Tente pesquisar por outro termo ou escolha outra categoria.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 mobile-grid">
                  {filteredProducts.map((product) => {
                    const itemInCart = cart.find((c) => c.product.id === product.id);
                    return (
                      <article
                        key={product.id}
                        className={`rounded-2xl border overflow-hidden shadow-sm flex flex-col ${themeClasses.card}`}
                      >
                        <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0A192F] text-white text-[10px] sm:text-[11px] font-semibold">
                            {product.category}
                          </span>
                          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9px] sm:text-[10px] font-semibold">
                            {product.stock} un.
                          </span>
                        </div>

                        <div className="p-2.5 sm:p-4 flex flex-col flex-1 mobile-card-body">
                          <h4
                            className={`font-bold text-xs sm:text-base leading-snug line-clamp-2 mobile-card-title ${themeClasses.title}`}
                            style={{ margin: 0 }}
                          >
                            {product.name}
                          </h4>
                          <p
                            className={`text-[11px] sm:text-xs mt-1 line-clamp-2 flex-1 ${themeClasses.subMuted}`}
                            style={{ margin: '0.25rem 0 0' }}
                          >
                            {product.description}
                          </p>

                          <div className={`mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${themeClasses.divider}`}>
                            <div>
                              <span className={`hidden sm:block text-[10px] uppercase tracking-wider font-semibold ${themeClasses.subMuted}`}>
                                Preço
                              </span>
                              <span className={`text-sm sm:text-lg font-extrabold mobile-card-price ${themeClasses.title}`}>
                                {formatMT(product.price)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => addToCart(product)}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r text-[#0A192F] text-xs font-bold shadow-sm mobile-add-btn"
                              style={{ border: 'none' }}
                            >
                              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              <span>{itemInCart ? `(${itemInCart.quantity}) +` : 'Adicionar'}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {view === 'checkout' && (
          <section className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
            <button
              type="button"
              onClick={() => setView('store')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A192F] mb-5 bg-white px-3 py-2 rounded-xl border border-slate-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar aos produtos
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSubmitOrder}
                className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5"
              >
                <div>
                  <h2 className="text-xl font-extrabold text-[#0A192F]" style={{ margin: 0 }}>Finalizar Encomenda</h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Não precisa criar conta. Entregas apenas na <strong>Cidade da Matola</strong>.
                  </p>
                </div>

                {checkoutError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#0A192F] mb-1.5">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Maria Cossa"
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0A192F] mb-1.5">
                    Número de telefone (Moçambique)
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ex: 84 123 4567"
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0A192F] mb-1.5">
                    Bairro / Zona de entrega (Matola)
                  </label>
                  <select
                    value={selectedZoneId}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-slate-50 text-sm"
                  >
                    {deliveryZones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name} — {formatMT(zone.fee)} ({zone.estimatedTime})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-[#0A192F]">
                    Método de pagamento
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-bold text-sm text-[#0A192F]">
                        <Banknote className="w-4 h-4 text-emerald-600" />
                        Cash (Dinheiro na Entrega)
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5" style={{ margin: '0.125rem 0 0' }}>
                        Pague directamente ao estafeta quando receber a encomenda na Matola.
                      </p>
                    </div>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'mpesa' as const, label: 'M-Pesa', desc: 'Demo' },
                      { id: 'emola' as const, label: 'e-Mola', desc: 'Demo' },
                      { id: 'mkesh' as const, label: 'mKesh', desc: 'Demo' },
                    ].map((m) => (
                      <label
                        key={m.id}
                        className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === m.id}
                          onChange={() => setPaymentMethod(m.id)}
                        />
                        <div>
                          <div className="flex items-center gap-1 text-xs font-bold text-[#0A192F]">
                            <Smartphone className="w-3.5 h-3.5 text-[#C59B27]" />
                            {m.label}
                          </div>
                          <span className="text-[10px] text-amber-700 font-semibold">
                            {m.desc}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {paymentMethod !== 'cash' && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        <strong>Modo de Demonstração:</strong> Pagamento móvel em modo demo. A encomenda será registada para confirmar pelo WhatsApp.
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-sm shadow-md"
                  style={{ border: 'none' }}
                >
                  {isSubmittingOrder ? 'A registar encomenda...' : `Confirmar Encomenda • ${formatMT(orderTotal)}`}
                </button>
              </form>

              <aside className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3" style={{ margin: 0 }}>
                  Resumo do Pedido ({cartCount})
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-3">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#0A192F] truncate" style={{ margin: 0 }}>
                          {item.product.name}
                        </p>
                        <p className="text-[11px] text-slate-500" style={{ margin: 0 }}>
                          {item.quantity}x {formatMT(item.product.price)}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-[#0A192F] shrink-0">
                        {formatMT(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatMT(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Entrega ({selectedZone?.name ?? 'Matola'})</span>
                    <span className="font-semibold">{formatMT(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#0A192F] pt-2 border-t border-slate-100">
                    <span>Total</span>
                    <span>{formatMT(orderTotal)}</span>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}

        {view === 'confirmation' && lastOrder && (
          <section className="max-w-xl mx-auto px-4 py-8 sm:py-14">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-600" />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-[#0A192F]" style={{ margin: 0 }}>
                  Encomenda Registada!
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Clique no botão abaixo para enviar o pedido directamente para o nosso WhatsApp.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A192F] text-[#D4AF37] font-mono font-bold text-sm">
                <span>{lastOrder.id}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(lastOrder.id);
                    showToast('Número da encomenda copiado!');
                  }}
                  className="text-white"
                  style={{ background: 'transparent', border: 'none' }}
                  aria-label="Copiar número da encomenda"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-left space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Cliente:</span>
                  <span className="font-bold text-[#0A192F]">{lastOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bairro (Matola):</span>
                  <span className="font-bold text-[#0A192F]">{lastOrder.zoneName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pagamento:</span>
                  <span className="font-bold text-[#0A192F]">{getPaymentLabel(lastOrder.paymentMethod)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estado:</span>
                  <span className="font-bold text-amber-700">{lastOrder.status}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between text-base font-extrabold text-[#0A192F]">
                  <span>Total:</span>
                  <span>{formatMT(lastOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openWhatsAppOrder(settings.whatsappNumber, lastOrder)}
                className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm shadow-md inline-flex items-center justify-center gap-2"
                style={{ border: 'none' }}
              >
                <MessageCircle className="w-5 h-5" />
                Enviar Encomenda no WhatsApp ({settings.whatsappNumber})
              </button>

              <button
                type="button"
                onClick={() => setView('store')}
                className="w-full py-2.5 rounded-xl border border-slate-300 bg-white text-[#0A192F] font-bold text-sm"
              >
                Voltar à Loja
              </button>
            </div>
          </section>
        )}

        {view === 'admin-login' && (
          <section className="max-w-md mx-auto px-4 py-12 sm:py-20">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 text-center">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName}
                  className="w-16 h-16 rounded-2xl object-cover mx-auto mb-4 border-2 border-[#D4AF37] shadow-md bg-white"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-[#0A192F] flex items-center justify-center mx-auto mb-4 shadow-md">
                  <span className="text-2xl font-black text-[#D4AF37]">U</span>
                </div>
              )}
              <h2 className="text-xl font-extrabold text-[#0A192F]" style={{ margin: 0 }}>
                Área de Administração
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Introduza a palavra-passe de administrador para gerir a loja.
              </p>

              <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Palavra-passe"
                    className="w-full px-4 pr-11 py-3 font-medium rounded-xl border border-slate-300 bg-slate-50 text-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className="text-slate-400 p-1 absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ background: 'transparent', border: 'none' }}
                    aria-label={showLoginPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {loginError && <p className="text-xs text-red-600 font-semibold">{loginError}</p>}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-sm shadow"
                  style={{ border: 'none' }}
                >
                  Entrar no Painel
                </button>
              </form>

              <button
                type="button"
                onClick={() => setView('store')}
                className="mt-5 text-xs font-semibold text-[#0A192F]"
                style={{ background: 'transparent', border: 'none' }}
              >
                ← Voltar à loja
              </button>
            </div>
          </section>
        )}

        {view === 'admin' && (
          <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A192F]" style={{ margin: 0 }}>
                  Painel de Administração
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Gerir produtos, categorias, logo, segurança e encomendas da URBANSHOP.
                </p>
                <p className="text-[11px] font-semibold text-slate-500 mt-1">
                  {SYNC_LABELS[syncStatus]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('store')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0A192F]"
              >
                <LogOut className="w-4 h-4" />
                Sair do Painel
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
              {[
                { id: 'products', label: 'Produtos', icon: Package },
                { id: 'categories', label: 'Categorias', icon: Tag },
                { id: 'delivery', label: 'Definições & Senha', icon: KeyRound },
                { id: 'orders', label: `Encomendas (${orders.length})`, icon: ClipboardList },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = adminTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdminTab(tab.id as typeof adminTab)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0A192F] text-[#D4AF37] shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                    style={active ? { border: 'none' } : undefined}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {adminTab === 'products' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveProduct}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
                >
                  <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3" style={{ margin: 0 }}>
                    {editingProductId ? 'Editar Produto' : 'Adicionar Novo Produto'}
                  </h3>

                  {prodError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                      {prodError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#0A192F] mb-1">
                      Nome do produto
                    </label>
                    <input
                      type="text"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="Ex: Perfume Floral 100ml"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0A192F] mb-1">
                        Categoria
                      </label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0A192F] mb-1">
                        Preço (MT)
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="Ex: 1500"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0A192F] mb-1">
                      Quantidade em Stock (quando for 0, desaparece da loja)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      placeholder="Ex: 5"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0A192F] mb-1">
                      Descrição
                    </label>
                    <textarea
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                      rows={3}
                      placeholder="Descreva o produto..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#0A192F]">
                      Foto do produto
                    </label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2.5 rounded-xl border border-dashed bg-slate-50 text-[#0A192F] text-xs font-bold inline-flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4 text-[#C59B27]" />
                      Carregar foto do telemóvel / PC
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="hidden"
                    />
                    <input
                      type="text"
                      value={prodImage.startsWith('data:') ? '' : prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      placeholder="Ou cole o URL da imagem..."
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    {prodImage && (
                      <img
                        src={prodImage}
                        alt="Pré-visualização"
                        className="w-full h-36 object-cover rounded-xl border border-slate-200"
                      />
                    )}
                  </div>

                  <label className="flex items-center gap-2 text-xs font-bold text-[#0A192F]">
                    <input
                      type="checkbox"
                      checked={prodInStock}
                      onChange={(e) => setProdInStock(e.target.checked)}
                    />
                    Disponível para compra na loja
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-sm shadow"
                      style={{ border: 'none' }}
                    >
                      {editingProductId ? 'Guardar Alterações' : 'Adicionar Produto'}
                    </button>
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-600"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3" style={{ margin: 0 }}>
                    Produtos Cadastrados ({products.length})
                  </h3>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#0A192F] truncate" style={{ margin: 0 }}>
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-500" style={{ margin: 0 }}>
                            {product.category} • <strong className="text-[#0A192F]">{formatMT(product.price)}</strong>
                          </p>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              product.inStock && product.stock > 0
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {product.inStock && product.stock > 0
                              ? `Visível na loja (${product.stock} un.)`
                              : 'Esgotado (Oculto na loja)'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAdjustProductStock(product.id, -1)}
                            className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0A192F] font-extrabold text-xs flex items-center justify-center"
                            aria-label="Diminuir stock"
                          >
                            -
                          </button>
                          <span className="text-xs font-extrabold px-1">{product.stock}</span>
                          <button
                            type="button"
                            onClick={() => handleAdjustProductStock(product.id, 1)}
                            className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0A192F] font-extrabold text-xs flex items-center justify-center"
                            aria-label="Aumentar stock"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditProduct(product)}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-[#0A192F]"
                            aria-label="Editar produto"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-red-600"
                            aria-label="Eliminar produto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'categories' && (
              <div className="max-w-xl bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5" style={{ marginLeft: 0 }}>
                <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3" style={{ margin: 0 }}>
                  Gerir Categorias
                </h3>
                <form onSubmit={handleAddCategory} className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nova categoria (ex: Relógios)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-sm shrink-0"
                    style={{ border: 'none' }}
                  >
                    Adicionar
                  </button>
                </form>

                <div className="space-y-2">
                  {categories.map((cat) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <span className="text-sm font-bold text-[#0A192F]">{cat}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1.5 rounded-lg bg-white text-red-600 border border-slate-200"
                        aria-label={`Eliminar categoria ${cat}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'delivery' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
                    <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3 flex items-center gap-2" style={{ margin: 0 }}>
                      <ImageIcon className="w-4 h-4 text-[#C59B27]" />
                      Identidade Visual / Logo
                    </h3>

                    <div className="flex items-center gap-4">
                      {settings.logoUrl ? (
                        <img
                          src={settings.logoUrl}
                          alt="Logo actual"
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#D4AF37] bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-r flex items-center justify-center shrink-0 shadow">
                          <span className="text-2xl font-black text-[#0A192F]">U</span>
                        </div>
                      )}
                      <div className="space-y-2 flex-1">
                        <button
                          type="button"
                          onClick={() => logoFileInputRef.current?.click()}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A192F] text-[#D4AF37] text-xs font-bold"
                          style={{ border: 'none' }}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Carregar logo do telemóvel / PC
                        </button>
                        <input
                          ref={logoFileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleLogoFileUpload}
                          className="hidden"
                        />
                        {settings.logoUrl && (
                          <button
                            type="button"
                            onClick={handleRestoreDefaultLogo}
                            className="w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-600 text-[11px] font-semibold"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Restaurar logo padrão
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editLogoUrl.startsWith('data:') ? '' : editLogoUrl}
                        onChange={(e) => setEditLogoUrl(e.target.value)}
                        placeholder="Ou cole o URL de uma imagem..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleSaveLogoUrl}
                        className="px-3 py-2 rounded-xl bg-gradient-to-r text-[#0A192F] text-xs font-bold"
                        style={{ border: 'none' }}
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveSettings}
                    className={`rounded-2xl border p-5 space-y-4 shadow-sm ${themeClasses.card}`}
                  >
                    <h3 className={`font-extrabold border-b pb-3 ${themeClasses.title} ${themeClasses.divider}`} style={{ margin: 0 }}>
                      Configurações da Loja
                    </h3>

                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${themeClasses.title}`}>
                        Tonalidade / Tema da Loja
                      </label>
                      <select
                        value={editTheme}
                        onChange={(e) => setEditTheme(e.target.value as StoreTheme)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold ${themeClasses.input}`}
                      >
                        <option value="classic">Claro Clássico (Fundo Suave)</option>
                        <option value="warm">Quente Creme (Mais confortável à vista)</option>
                        <option value="dark">Escuro Elegante (Azul-Marinho & Dourado)</option>
                      </select>
                      <p className={`text-[11px] mt-1 ${themeClasses.subMuted}`}>
                        Escolha uma tonalidade com bom contraste para facilitar a leitura.
                      </p>
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1 ${themeClasses.title}`}>
                        Slogan da loja
                      </label>
                      <input
                        type="text"
                        value={editSlogan}
                        onChange={(e) => setEditSlogan(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${themeClasses.input}`}
                      />
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1 ${themeClasses.title}`}>
                        Número de WhatsApp (receber encomendas)
                      </label>
                      <input
                        type="tel"
                        value={editWhatsapp}
                        onChange={(e) => setEditWhatsapp(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${themeClasses.input}`}
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#0A192F] text-[#D4AF37] font-extrabold text-sm flex items-center justify-center gap-2"
                      style={{ border: 'none' }}
                    >
                      <Save className="w-4 h-4" />
                      Guardar Configurações
                    </button>
                  </form>

                  <form
                    onSubmit={handleChangeAdminPassword}
                    className="bg-white rounded-2xl border-2 p-5 space-y-3.5 shadow-sm"
                  >
                    <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3 flex items-center gap-2" style={{ margin: 0 }}>
                      <KeyRound className="w-4 h-4 text-[#C59B27]" />
                      Trocar Senha de Administrador
                    </h3>

                    {passwordChangeMsg && (
                      <div
                        className={`p-2.5 rounded-xl text-xs font-semibold ${
                          passwordChangeMsg.type === 'error'
                            ? 'bg-red-50 border border-red-200 text-red-700'
                            : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                        }`}
                      >
                        {passwordChangeMsg.text}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-[#0A192F] mb-1">
                        Palavra-passe actual
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPasswordInput}
                        onChange={(e) => setCurrentPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0A192F] mb-1">
                        Nova palavra-passe (letras + números)
                      </label>
                      <input
                        type="password"
                        required
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="Mín. 6 caracteres"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0A192F] mb-1">
                        Confirmar nova palavra-passe
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-sm flex items-center justify-center gap-2 shadow"
                      style={{ border: 'none' }}
                    >
                      <Lock className="w-4 h-4" />
                      Actualizar Palavra-passe
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
                  <h3 className="font-extrabold text-[#0A192F] border-b border-slate-100 pb-3" style={{ margin: 0 }}>
                    Bairros & Taxas de Entrega (Matola)
                  </h3>

                  <form onSubmit={handleAddZone} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={newZoneName}
                      onChange={(e) => setNewZoneName(e.target.value)}
                      placeholder="Nome do bairro"
                      className="sm:col-span-5 px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <input
                      type="number"
                      value={newZoneFee}
                      onChange={(e) => setNewZoneFee(e.target.value)}
                      placeholder="Taxa (MT)"
                      className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      value={newZoneTime}
                      onChange={(e) => setNewZoneTime(e.target.value)}
                      placeholder="Tempo"
                      className="sm:col-span-3 px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 py-2.5 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-xs"
                      style={{ border: 'none' }}
                    >
                      Adicionar
                    </button>
                  </form>

                  <div className="space-y-2">
                    {deliveryZones.map((zone) => (
                      <div
                        key={zone.id}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-bold text-[#0A192F]" style={{ margin: 0 }}>{zone.name}</p>
                          <p className="text-[11px] text-slate-500" style={{ margin: 0 }}>{zone.estimatedTime}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={zone.fee}
                            onChange={(e) => handleUpdateZoneFee(zone.id, e.target.value)}
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-bold text-[#0A192F] bg-white"
                          />
                          <span className="text-xs font-bold text-slate-500">MT</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteZone(zone.id)}
                            className="p-1.5 rounded-lg bg-white text-red-600 border border-slate-200"
                            aria-label={`Remover bairro ${zone.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                    <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-[#0A192F]">Ainda não existem encomendas.</p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <span className="font-mono font-extrabold text-sm text-[#0A192F]">
                            {order.id}
                          </span>
                          <span className="text-xs text-slate-400 ml-2">{formatOrderDate(order.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-slate-50"
                          >
                            {(['Pendente', 'Confirmada', 'Em Entrega', 'Entregue', 'Cancelada'] as OrderStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                          <button
                            type="button"
                            onClick={() => openWhatsAppOrder(settings.whatsappNumber, order)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                            style={{ border: 'none' }}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500">Cliente:</span>{' '}
                          <strong className="text-[#0A192F]">{order.customerName}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Telefone:</span>{' '}
                          <strong className="text-[#0A192F]">{order.customerPhone}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Zona:</span>{' '}
                          <strong className="text-[#0A192F]">{order.zoneName}</strong>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {item.quantity}x {item.name}
                            </span>
                            <span className="font-bold">{formatMT(item.price * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="border-t border-slate-200 pt-1.5 mt-1.5 flex justify-between font-extrabold text-[#0A192F]">
                          <span>Total ({getPaymentLabel(order.paymentMethod)})</span>
                          <span>{formatMT(order.total)}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="hidden md:block bg-[#0A192F] text-slate-300 border-t border-[#D4AF37]/30 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs">
          <span>
            © {new Date().getFullYear()} <strong className="text-white">URBANSHOP</strong> — {settings.slogan}
          </span>
          <span>Entregas exclusivas na Cidade da Matola • WhatsApp: {settings.whatsappNumber}</span>
        </div>
      </footer>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsCartOpen(false)}
          />
          <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10" style={{ marginLeft: 'auto', marginRight: 0 }}>
            <div className="p-4 bg-[#0A192F] text-white flex items-center justify-between border-b border-[#D4AF37]/40">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-extrabold text-base" style={{ margin: 0 }}>O seu Carrinho ({cartCount})</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-lg bg-[#0F2342] text-white"
                style={{ border: 'none' }}
                aria-label="Fechar carrinho"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="font-bold text-[#0A192F]">O seu carrinho está vazio.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Adicione produtos para começar a sua encomenda.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 bg-slate-50"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-[#0A192F] line-clamp-2" style={{ margin: 0 }}>
                        {item.product.name}
                      </h4>
                      <p className="text-xs font-extrabold text-[#C59B27] mt-0.5" style={{ margin: '0.125rem 0 0' }}>
                        {formatMT(item.product.price)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.product.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-[#0A192F] flex items-center justify-center"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-extrabold w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.product.id, 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-[#0A192F] flex items-center justify-center"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-2 text-red-500 bg-white border border-slate-200 rounded-lg"
                      aria-label="Remover produto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t border-slate-200 bg-white space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600 font-semibold">Subtotal</span>
                  <span className="font-extrabold text-[#0A192F]">{formatMT(subtotal)}</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Taxa de entrega na Matola calculada no próximo passo conforme o bairro.
                </p>
                <button
                  type="button"
                  onClick={goToCheckout}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r text-[#0A192F] font-extrabold text-sm shadow-md"
                  style={{ border: 'none' }}
                >
                  Avançar para Encomenda
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A192F] border-t border-[#D4AF37]/40 px-2 py-1.5 shadow-2xl">
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => {
              setView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center justify-center py-1 rounded-xl bg-[#0A192F] ${
              view === 'store' ? 'text-[#D4AF37]' : 'text-slate-300'
            }`}
            style={{ border: 'none' }}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Início</span>
          </button>

          <button
            type="button"
            onClick={handleFocusSearchMobile}
            className="flex flex-col items-center justify-center py-1 rounded-xl bg-[#0A192F] text-slate-300"
            style={{ border: 'none' }}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Pesquisar</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative flex flex-col items-center justify-center py-1 rounded-xl bg-[#0A192F] text-slate-300"
            style={{ border: 'none' }}
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#D4AF37] text-[#0A192F] text-[9px] font-black flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold mt-0.5">Carrinho</span>
          </button>

          <button
            type="button"
            onClick={() => setView(view === 'admin' ? 'store' : 'admin-login')}
            className={`flex flex-col items-center justify-center py-1 rounded-xl bg-[#0A192F] ${
              view === 'admin' || view === 'admin-login' ? 'text-[#D4AF37]' : 'text-slate-300'
            }`}
            style={{ border: 'none' }}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Admin</span>
          </button>
        </div>
      </nav>

      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#0A192F] text-white text-sm font-semibold shadow-xl border border-[#D4AF37] flex items-center gap-2 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
