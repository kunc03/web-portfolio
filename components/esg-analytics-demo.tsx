'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  BsArrowLeft,
  BsCheckCircleFill,
  BsClockHistory,
  BsDownload,
  BsExclamationTriangle,
  BsLockFill,
  BsShieldLock,
  BsXCircle,
} from 'react-icons/bs';
import { FiActivity, FiDatabase, FiGlobe, FiRefreshCw, FiSearch, FiShield } from 'react-icons/fi';

type Role = 'reporter' | 'auditor' | 'admin';
type Permission = 'view' | 'submit' | 'verify' | 'export' | 'lock';
type Locale = 'en' | 'id' | 'ja' | 'zh';
type ScopeCategory = 'Scope 1' | 'Scope 2' | 'Scope 3';
type DisclosureStatus = 'Draft' | 'In Review' | 'Verified' | 'Locked';

interface DisclosureRecord {
  id: string;
  entity: string;
  sector: string;
  scope: ScopeCategory;
  emissionsTco2e: number;
  yoyDeltaPct: number;
  status: DisclosureStatus;
  updatedAt: string;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  actorRole: Role;
  action: string;
  outcome: 'allowed' | 'blocked' | 'rollback';
  detail: string;
}

interface CacheSnapshot {
  key: string;
  cachedAt: number;
  rows: DisclosureRecord[];
}

const CACHE_TTL_MS = 15_000;

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  reporter: ['view', 'submit', 'export'],
  auditor: ['view', 'verify', 'export'],
  admin: ['view', 'submit', 'verify', 'export', 'lock'],
};

const INITIAL_RECORDS: DisclosureRecord[] = [
  {
    id: 'ESG-2026-01',
    entity: 'Meridian Logistics SG Pte Ltd',
    sector: 'Transportation',
    scope: 'Scope 1',
    emissionsTco2e: 4820.5,
    yoyDeltaPct: -6.4,
    status: 'Verified',
    updatedAt: '2026-11-28T09:15:00Z',
  },
  {
    id: 'ESG-2026-02',
    entity: 'Pacific Precision Manufacturing',
    sector: 'Industrial',
    scope: 'Scope 2',
    emissionsTco2e: 3190.2,
    yoyDeltaPct: -11.2,
    status: 'In Review',
    updatedAt: '2026-12-01T14:40:00Z',
  },
  {
    id: 'ESG-2026-03',
    entity: 'Harborview Commercial REIT',
    sector: 'Real Estate',
    scope: 'Scope 2',
    emissionsTco2e: 2415.8,
    yoyDeltaPct: 1.8,
    status: 'Draft',
    updatedAt: '2026-12-03T06:20:00Z',
  },
  {
    id: 'ESG-2026-04',
    entity: 'Nusantara Agri-Supply Corp',
    sector: 'Supply Chain',
    scope: 'Scope 3',
    emissionsTco2e: 11450.0,
    yoyDeltaPct: -3.5,
    status: 'In Review',
    updatedAt: '2026-12-04T11:10:00Z',
  },
  {
    id: 'ESG-2026-05',
    entity: 'Apex FinTech Data Centers',
    sector: 'Technology',
    scope: 'Scope 2',
    emissionsTco2e: 1860.4,
    yoyDeltaPct: -14.7,
    status: 'Locked',
    updatedAt: '2026-11-20T08:00:00Z',
  },
  {
    id: 'ESG-2026-06',
    entity: 'Straits Marine Bunkering',
    sector: 'Energy & Maritime',
    scope: 'Scope 3',
    emissionsTco2e: 8930.6,
    yoyDeltaPct: 2.4,
    status: 'Draft',
    updatedAt: '2026-12-05T03:05:00Z',
  },
];

const LOCALE_CONFIG: Record<
  Locale,
  {
    intl: string;
    label: string;
    badge: string;
    title: string;
    subtitle: string;
    totalEmissions: string;
    verifiedRate: string;
    activeRole: string;
    cacheLabel: string;
    exportCsv: string;
    refetch: string;
    searchPlaceholder: string;
    entityCol: string;
    scopeCol: string;
    emissionsCol: string;
    yoyCol: string;
    statusCol: string;
    actionsCol: string;
    statusLabels: Record<DisclosureStatus, string>;
    roleLabels: Record<Role, string>;
  }
> = {
  en: {
    intl: 'en-SG',
    label: 'English (SG)',
    badge: 'Self-Initiated React 19 + TypeScript Case Study',
    title: 'Enterprise ESG Disclosure & RBAC Registry Console',
    subtitle:
      'Interactive architecture showcase demonstrating legacy-free enterprise UI, 3-tier RBAC permission enforcement, TTL client caching, optimistic concurrency locks, 4-locale formatting, and formula-safe CSV exports.',
    totalEmissions: 'Filtered Emissions (tCO₂e)',
    verifiedRate: 'Verified / Locked',
    activeRole: 'Active RBAC Role',
    cacheLabel: 'Query Cache State',
    exportCsv: 'Safe CSV Export',
    refetch: 'Invalidate & Refetch',
    searchPlaceholder: 'Filter entity or ID...',
    entityCol: 'Corporate Entity',
    scopeCol: 'Scope',
    emissionsCol: 'Emissions (tCO₂e)',
    yoyCol: 'YoY Change',
    statusCol: 'Workflow Status',
    actionsCol: 'RBAC Actions',
    statusLabels: { Draft: 'Draft', 'In Review': 'In Review', Verified: 'Verified', Locked: 'Locked' },
    roleLabels: { reporter: 'Corporate Reporter', auditor: 'Compliance Auditor', admin: 'Platform Admin' },
  },
  id: {
    intl: 'id-ID',
    label: 'Bahasa Indonesia',
    badge: 'Studi Kasus Interaktif React 19 + TypeScript',
    title: 'Konsol Registri ESG & Kontrol Akses RBAC Enterprise',
    subtitle:
      'Demo arsitektur interaktif yang mendemonstrasikan modernisasi UI enterprise, penegakan izin RBAC 3-peran, caching TTL sisi klien, optimistic concurrency lock, lokalisasi 4 bahasa, dan ekspor CSV aman.',
    totalEmissions: 'Emisi Terfilter (tCO₂e)',
    verifiedRate: 'Terverifikasi / Terkunci',
    activeRole: 'Peran RBAC Aktif',
    cacheLabel: 'Status Cache Query',
    exportCsv: 'Ekspor CSV Aman',
    refetch: 'Reset & Muat Ulang',
    searchPlaceholder: 'Cari entitas atau ID...',
    entityCol: 'Entitas Korporasi',
    scopeCol: 'Cakupan',
    emissionsCol: 'Emisi (tCO₂e)',
    yoyCol: 'Perubahan YoY',
    statusCol: 'Status Alur',
    actionsCol: 'Aksi RBAC',
    statusLabels: { Draft: 'Draf', 'In Review': 'Ditinjau', Verified: 'Terverifikasi', Locked: 'Terkunci' },
    roleLabels: { reporter: 'Pelapor Korporasi', auditor: 'Auditor Kepatuhan', admin: 'Admin Platform' },
  },
  ja: {
    intl: 'ja-JP',
    label: '日本語',
    badge: 'React 19 + TypeScript インタラクティブ事例',
    title: 'エンタープライズESG開示・RBACレジストリコンソール',
    subtitle:
      'レガシー脱却UI、3層RBAC権限制御、TTLクライアントキャッシュ、楽観的排他ロック、4言語ローカライズ、数式インジェクション対策CSV出力を実装した実演デモです。',
    totalEmissions: '抽出排出量 (tCO₂e)',
    verifiedRate: '検証済み / ロック済み',
    activeRole: '有効なRBACロール',
    cacheLabel: 'キャッシュ状態',
    exportCsv: '安全CSV出力',
    refetch: 'キャッシュ破棄・再取得',
    searchPlaceholder: '企業名またはIDで検索...',
    entityCol: '対象企業',
    scopeCol: 'スコープ',
    emissionsCol: '排出量 (tCO₂e)',
    yoyCol: '前年比',
    statusCol: 'ステータス',
    actionsCol: 'RBAC操作',
    statusLabels: { Draft: '下書き', 'In Review': '審査中', Verified: '検証済み', Locked: '確定ロック' },
    roleLabels: { reporter: '企業レポーター', auditor: 'コンプライアンス監査役', admin: 'プラットフォーム管理者' },
  },
  zh: {
    intl: 'zh-SG',
    label: '简体中文',
    badge: 'React 19 + TypeScript 交互式架构案例',
    title: '企业级 ESG 披露与 RBAC 权限注册控制台',
    subtitle:
      '演示现代化企业级 UI、三层 RBAC 权限矩阵、客户端 TTL 缓存、乐观并发锁、四语言本地化及防公式注入的安全 CSV 导出。',
    totalEmissions: '已筛选排放量 (tCO₂e)',
    verifiedRate: '已验证 / 已锁定',
    activeRole: '当前 RBAC 角色',
    cacheLabel: '查询缓存状态',
    exportCsv: '安全导出 CSV',
    refetch: '清除缓存并刷新',
    searchPlaceholder: '搜索企业或编号...',
    entityCol: '企业实体',
    scopeCol: '排放范围',
    emissionsCol: '排放量 (tCO₂e)',
    yoyCol: '同比变化',
    statusCol: '审批状态',
    actionsCol: 'RBAC 操作',
    statusLabels: { Draft: '草稿', 'In Review': '审核中', Verified: '已验证', Locked: '已锁定' },
    roleLabels: { reporter: '企业填报员', auditor: '合规审计员', admin: '平台管理员' },
  },
};

function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) before CSV quoting.
 */
function sanitizeCsvCell(value: string | number): string {
  const raw = String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function EsgAnalyticsDemo() {
  const [role, setRole] = useState<Role>('auditor');
  const [locale, setLocale] = useState<Locale>('en');
  const [records, setRecords] = useState<DisclosureRecord[]>(INITIAL_RECORDS);
  const [scopeFilter, setScopeFilter] = useState<'All' | ScopeCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | DisclosureStatus>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'emissions' | 'yoy'>('emissions');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [cacheMeta, setCacheMeta] = useState<{ status: 'HIT' | 'MISS'; ageSec: number; loading: boolean }>({
    status: 'HIT',
    ageSec: 0,
    loading: false,
  });
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: 'init-1',
      timestamp: 'Session Init',
      actorRole: 'auditor',
      action: 'SESSION_BOOT',
      outcome: 'allowed',
      detail: 'Initialized RBAC matrix and seeded TTL query cache (15s window).',
    },
  ]);

  const cacheRef = useRef<CacheSnapshot | null>({
    key: 'all',
    cachedAt: Date.now(),
    rows: INITIAL_RECORDS,
  });

  const t = LOCALE_CONFIG[locale];

  const appendAudit = useCallback((actorRole: Role, action: string, outcome: AuditEntry['outcome'], detail: string) => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setAuditLogs((prev) => [{ id: `${Date.now()}-${Math.random()}`, timestamp, actorRole, action, outcome, detail }, ...prev].slice(0, 14));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!cacheRef.current) return;
      const ageSec = Math.floor((Date.now() - cacheRef.current.cachedAt) / 1000);
      setCacheMeta((prev) => ({
        ...prev,
        ageSec,
        status: ageSec * 1000 < CACHE_TTL_MS ? 'HIT' : 'MISS',
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleRoleSwitch = (nextRole: Role) => {
    setRole(nextRole);
    appendAudit(nextRole, 'ROLE_SWITCH', 'allowed', `Switched active RBAC context to "${nextRole}".`);
  };

  const handleInvalidateAndRefetch = async () => {
    cacheRef.current = null;
    setCacheMeta({ status: 'MISS', ageSec: 0, loading: true });
    await new Promise((resolve) => setTimeout(resolve, 450));
    cacheRef.current = { key: 'all', cachedAt: Date.now(), rows: records };
    setCacheMeta({ status: 'HIT', ageSec: 0, loading: false });
    appendAudit(role, 'CACHE_INVALIDATE', 'allowed', 'Cache cleared and synchronized fresh snapshot.');
    toast.success('Refetched data and refreshed 15s TTL cache.');
  };

  const transitionStatus = async (row: DisclosureRecord, nextStatus: DisclosureStatus, requiredPerm: Permission) => {
    if (!hasPermission(role, requiredPerm)) {
      appendAudit(role, `RBAC_DENY_${nextStatus.toUpperCase()}`, 'blocked', `${role} lacks "${requiredPerm}" permission on ${row.id}.`);
      toast.error(`Access denied: "${role}" cannot perform "${requiredPerm}".`);
      return;
    }

    if (pendingIds[row.id]) {
      appendAudit(role, 'CONCURRENCY_LOCK', 'blocked', `Duplicate mutation prevented for ${row.id} while in flight.`);
      return;
    }

    const previousSnapshot = records;
    setPendingIds((prev) => ({ ...prev, [row.id]: true }));

    // Optimistic update
    const updatedAt = new Date().toISOString();
    setRecords((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus, updatedAt } : r)));

    await new Promise((resolve) => setTimeout(resolve, 550));

    if (simulateFailure) {
      setRecords(previousSnapshot);
      setPendingIds((prev) => {
        const next = { ...prev };
        delete next[row.id];
        return next;
      });
      appendAudit(role, `OPTIMISTIC_ROLLBACK`, 'rollback', `Simulated network 503 rolled back ${row.id} to ${row.status}.`);
      toast.error(`Server error on ${row.id} — rolled back cleanly.`);
      return;
    }

    setPendingIds((prev) => {
      const next = { ...prev };
      delete next[row.id];
      return next;
    });
    cacheRef.current = {
      key: 'all',
      cachedAt: Date.now(),
      rows: previousSnapshot.map((r) => (r.id === row.id ? { ...r, status: nextStatus, updatedAt } : r)),
    };
    setCacheMeta({ status: 'HIT', ageSec: 0, loading: false });
    appendAudit(role, `STATUS_${nextStatus.toUpperCase().replace(/\s+/g, '_')}`, 'allowed', `${row.id} transitioned ${row.status} → ${nextStatus}.`);
    toast.success(`${row.id} updated to ${nextStatus}`);
  };

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records
      .filter((r) => (scopeFilter === 'All' ? true : r.scope === scopeFilter))
      .filter((r) => (statusFilter === 'All' ? true : r.status === statusFilter))
      .filter((r) => (!q ? true : r.entity.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.sector.toLowerCase().includes(q)))
      .sort((a, b) => {
        const diff = sortBy === 'emissions' ? a.emissionsTco2e - b.emissionsTco2e : a.yoyDeltaPct - b.yoyDeltaPct;
        return sortDir === 'desc' ? -diff : diff;
      });
  }, [records, scopeFilter, statusFilter, query, sortBy, sortDir]);

  const numberFormatter = useMemo(() => new Intl.NumberFormat(t.intl, { maximumFractionDigits: 1 }), [t.intl]);
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(t.intl, { dateStyle: 'medium', timeStyle: 'short' }), [t.intl]);

  const totalEmissions = useMemo(() => filteredRecords.reduce((sum, r) => sum + r.emissionsTco2e, 0), [filteredRecords]);
  const verifiedCount = useMemo(
    () => filteredRecords.filter((r) => r.status === 'Verified' || r.status === 'Locked').length,
    [filteredRecords]
  );

  const scopeBreakdown = useMemo(() => {
    const totals: Record<ScopeCategory, number> = { 'Scope 1': 0, 'Scope 2': 0, 'Scope 3': 0 };
    for (const r of filteredRecords) totals[r.scope] += r.emissionsTco2e;
    const max = Math.max(1, ...Object.values(totals));
    return (['Scope 1', 'Scope 2', 'Scope 3'] as ScopeCategory[]).map((scope) => ({
      scope,
      value: totals[scope],
      pctWidth: Math.max(6, Math.round((totals[scope] / max) * 100)),
    }));
  }, [filteredRecords]);

  const handleSafeCsvExport = () => {
    if (!hasPermission(role, 'export')) {
      appendAudit(role, 'EXPORT_BLOCKED', 'blocked', 'Export blocked by RBAC policy.');
      toast.error('Export permission required.');
      return;
    }

    const headers = ['ID', 'Entity', 'Sector', 'Scope', 'Emissions_tCO2e', 'YoY_Delta_Pct', 'Status', 'Updated_At'];
    const csvRows = [
      headers.map(sanitizeCsvCell).join(','),
      ...filteredRecords.map((r) =>
        [r.id, r.entity, r.sector, r.scope, r.emissionsTco2e, r.yoyDeltaPct, r.status, r.updatedAt].map(sanitizeCsvCell).join(',')
      ),
    ];

    const blob = new Blob([`\uFEFF${csvRows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `esg-disclosures-${locale}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    appendAudit(role, 'SAFE_CSV_EXPORT', 'allowed', `Exported ${filteredRecords.length} rows with UTF-8 BOM & formula sanitization.`);
    toast.success(`Exported ${filteredRecords.length} rows safely.`);
  };

  return (
    <div className="w-full max-w-[72rem] mx-auto px-4 pb-20 space-y-6">
      {/* Top Return Navigation & Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 rounded-full bg-white/90 dark:bg-white/10 px-4 py-2 text-xs sm:text-sm font-medium text-gray-800 dark:text-white border border-black/10 dark:border-white/15 hover:bg-white transition"
        >
          <BsArrowLeft />
          Back to Portfolio Projects
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 ring-1 ring-inset ring-emerald-500/25 px-3.5 py-1.5 text-xs font-semibold">
          <FiShield className="w-3.5 h-3.5" />
          {t.badge}
        </span>
      </div>

      {/* Hero Header */}
      <section className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] backdrop-blur-md p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-950 dark:text-white">{t.title}</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">{t.subtitle}</p>
          </div>

          {/* Locale Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 mr-1">
              <FiGlobe className="w-3.5 h-3.5" /> i18n:
            </span>
            {(['en', 'id', 'ja', 'zh'] as Locale[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocale(loc)}
                className={[
                  'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                  locale === loc
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                    : 'bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-black/10',
                ].join(' ')}
              >
                {loc.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Controls Bar: RBAC Role Switcher + Cache/Failure Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4 pt-3 border-t border-black/10 dark:border-white/10">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <BsShieldLock /> RBAC Role Simulator (Enforces UI + Action Matrix)
            </div>
            <div className="flex flex-wrap gap-2">
              {(['reporter', 'auditor', 'admin'] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={[
                    'rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition border',
                    role === r
                      ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
                      : 'bg-white/75 dark:bg-white/5 text-gray-700 dark:text-gray-200 border-black/10 dark:border-white/15 hover:bg-white',
                  ].join(' ')}
                >
                  {t.roleLabels[r]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-gray-600 dark:text-gray-300">
              <span>Permissions:</span>
              {ROLE_PERMISSIONS[role].map((perm) => (
                <code key={perm} className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5 font-mono">
                  {perm}
                </code>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center lg:justify-end gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="accent-amber-600"
              />
              <BsExclamationTriangle />
              Simulate API 503 (Test Rollback)
            </label>

            <button
              type="button"
              onClick={handleInvalidateAndRefetch}
              disabled={cacheMeta.loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-white/10 border border-black/10 dark:border-white/15 px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-white hover:bg-gray-50 disabled:opacity-60 transition"
            >
              <FiRefreshCw className={cacheMeta.loading ? 'animate-spin' : ''} />
              {t.refetch}
            </button>

            <button
              type="button"
              onClick={handleSafeCsvExport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-950 px-3.5 py-2 text-xs font-semibold hover:opacity-90 transition"
            >
              <BsDownload />
              {t.exportCsv}
            </button>
          </div>
        </div>
      </section>

      {/* KPI Metrics + Scope Visualization */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] p-4 shadow-sm">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{t.totalEmissions}</div>
          <div className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{numberFormatter.format(totalEmissions)}</div>
          <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300">{filteredRecords.length} active entities</div>
        </div>

        <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] p-4 shadow-sm">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{t.verifiedRate}</div>
          <div className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">
            {verifiedCount} / {filteredRecords.length}
          </div>
          <div className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">Audit-ready compliance</div>
        </div>

        <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] p-4 shadow-sm">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
            <FiDatabase className="w-3.5 h-3.5" /> {t.cacheLabel}
          </div>
          <div className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">
            {cacheMeta.loading ? 'FETCHING' : `TTL ${cacheMeta.status}`}
          </div>
          <div className="mt-1 text-[11px] text-sky-700 dark:text-sky-300">
            Age: {cacheMeta.ageSec}s / {CACHE_TTL_MS / 1000}s window
          </div>
        </div>

        {/* Scope Breakdown Mini Bar Chart */}
        <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] p-4 shadow-sm space-y-2">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400">Scope 1 / 2 / 3 Breakdown</div>
          <div className="space-y-1.5">
            {scopeBreakdown.map((item) => (
              <div key={item.scope} className="space-y-0.5">
                <div className="flex justify-between text-[11px] font-medium text-gray-700 dark:text-gray-200">
                  <span>{item.scope}</span>
                  <span>{numberFormatter.format(item.value)}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
                    style={{ width: `${item.pctWidth}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters & Data Table */}
      <section className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] backdrop-blur-md shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[14rem] max-w-sm">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-9 w-full rounded-xl pl-9 pr-3 text-sm bg-white dark:bg-black/25 border border-black/10 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter scope"
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value as 'All' | ScopeCategory)}
              className="h-9 rounded-xl px-3 text-xs font-medium bg-white dark:bg-gray-900 border border-black/10 dark:border-white/15"
            >
              <option value="All">All Scopes</option>
              <option value="Scope 1">Scope 1</option>
              <option value="Scope 2">Scope 2</option>
              <option value="Scope 3">Scope 3</option>
            </select>

            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | DisclosureStatus)}
              className="h-9 rounded-xl px-3 text-xs font-medium bg-white dark:bg-gray-900 border border-black/10 dark:border-white/15"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="In Review">In Review</option>
              <option value="Verified">Verified</option>
              <option value="Locked">Locked</option>
            </select>

            <button
              type="button"
              onClick={() => {
                if (sortBy === 'emissions') setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
                else setSortBy('emissions');
              }}
              className="h-9 rounded-xl px-3 text-xs font-medium bg-black/5 dark:bg-white/10 hover:bg-black/10 transition"
            >
              Sort: {sortBy === 'emissions' ? 'Emissions' : 'YoY'} ({sortDir.toUpperCase()})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-black/10 dark:border-white/10 bg-gray-50/80 dark:bg-white/5 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3 px-4">{t.entityCol}</th>
                <th className="py-3 px-4">{t.scopeCol}</th>
                <th className="py-3 px-4 text-right">{t.emissionsCol}</th>
                <th className="py-3 px-4 text-right">{t.yoyCol}</th>
                <th className="py-3 px-4">{t.statusCol}</th>
                <th className="py-3 px-4 text-right">{t.actionsCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/10">
              {filteredRecords.map((row) => {
                const isBusy = Boolean(pendingIds[row.id]);
                const canSubmit = hasPermission(role, 'submit') && row.status === 'Draft';
                const canVerify = hasPermission(role, 'verify') && row.status === 'In Review';
                const canLock = hasPermission(role, 'lock') && row.status === 'Verified';

                return (
                  <tr key={row.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-gray-950 dark:text-white">{row.entity}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {row.id} · {row.sector} · {dateFormatter.format(new Date(row.updatedAt))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex rounded-full bg-sky-500/10 text-sky-800 dark:text-sky-200 px-2.5 py-0.5 text-xs font-medium">
                        {row.scope}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-gray-900 dark:text-white">
                      {numberFormatter.format(row.emissionsTco2e)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs">
                      <span className={row.yoyDeltaPct <= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}>
                        {row.yoyDeltaPct > 0 ? `+${row.yoyDeltaPct}%` : `${row.yoyDeltaPct}%`}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={[
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                          row.status === 'Verified'
                            ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                            : row.status === 'Locked'
                            ? 'bg-slate-800 text-white dark:bg-white/20'
                            : row.status === 'In Review'
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                            : 'bg-gray-200 text-gray-800 dark:bg-white/10 dark:text-gray-200',
                        ].join(' ')}
                      >
                        {row.status === 'Verified' && <BsCheckCircleFill className="text-[10px]" />}
                        {row.status === 'Locked' && <BsLockFill className="text-[10px]" />}
                        {row.status === 'In Review' && <BsClockHistory className="text-[10px]" />}
                        {t.statusLabels[row.status]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy || !canSubmit}
                          onClick={() => transitionStatus(row, 'In Review', 'submit')}
                          title={hasPermission(role, 'submit') ? 'Submit draft for review' : 'Requires submit permission'}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium bg-sky-600 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-sky-700 transition"
                        >
                          {isBusy ? '...' : 'Submit'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || !canVerify}
                          onClick={() => transitionStatus(row, 'Verified', 'verify')}
                          title={hasPermission(role, 'verify') ? 'Approve & verify disclosure' : 'Requires verify permission (Auditor/Admin)'}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium bg-emerald-600 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-emerald-700 transition"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || !canLock}
                          onClick={() => transitionStatus(row, 'Locked', 'lock')}
                          title={hasPermission(role, 'lock') ? 'Lock verified period' : 'Requires lock permission (Admin only)'}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium bg-gray-900 text-white dark:bg-white dark:text-gray-950 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition"
                        >
                          Lock
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Security & Activity Audit Log */}
      <section className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] backdrop-blur-md p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-gray-950 dark:text-white flex items-center gap-2">
            <FiActivity /> Real-Time Security &amp; Concurrency Audit Log
          </h2>
          <span className="text-xs text-gray-500 dark:text-gray-400">Tracks RBAC blocks, optimistic rollbacks &amp; exports</span>
        </div>

        <ul className="space-y-1.5 text-xs">
          {auditLogs.map((log) => (
            <li
              key={log.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-black/5 dark:border-white/10 bg-white/70 dark:bg-black/20 px-3 py-2"
            >
              <span className="font-mono text-[11px] text-gray-500 dark:text-gray-400">{log.timestamp}</span>
              <span
                className={[
                  'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold uppercase text-[10px]',
                  log.outcome === 'allowed'
                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                    : log.outcome === 'rollback'
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    : 'bg-red-500/15 text-red-800 dark:text-red-200',
                ].join(' ')}
              >
                {log.outcome === 'blocked' && <BsXCircle className="text-[9px]" />}
                {log.outcome}
              </span>
              <code className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">{log.actorRole}</code>
              <span className="font-semibold text-gray-900 dark:text-white">{log.action}</span>
              <span className="text-gray-600 dark:text-gray-300">{log.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
