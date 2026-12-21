import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Lock, LogOut, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { Button, ButtonLink } from '../components/Button';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { ServicesManager } from '../components/admin/ServicesManager';
import { PricingManager } from '../components/admin/PricingManager';
import { SettingsManager } from '../components/admin/SettingsManager';
import { EnquiriesManager } from '../components/admin/EnquiriesManager';
import { extractUserFriendlyError } from '../config/firebase';
import {
  DEFAULT_SITE_SETTINGS,
  loadAdminWorkspaceData,
  type AdminWorkspacePayload,
} from '../services/craftlaneService';

type AdminTab = 'portfolio' | 'services' | 'pricing' | 'settings' | 'enquiries';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    checkingAdmin,
    authError,
    signInWithGoogle,
    signOutUser,
    recheckAdmin,
  } = useAuth();
  const { refresh: refreshPublicContent } = useContent();

  const [tab, setTab] = useState<AdminTab>('portfolio');
  const [workspace, setWorkspace] = useState<AdminWorkspacePayload>({
    projects: [],
    services: [],
    pricing: [],
    settings: DEFAULT_SITE_SETTINGS,
    enquiries: [],
  });
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const payload = await loadAdminWorkspaceData();
      setWorkspace(payload);
    } catch (err) {
      setDataError(extractUserFriendlyError(err, 'Unable to load admin data.'));
    } finally {
      setLoadingData(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadWorkspace(), refreshPublicContent()]);
  }, [loadWorkspace, refreshPublicContent]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void loadWorkspace();
    }
  }, [authReady, user, isAdmin, loadWorkspace]);

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[720px] mx-auto px-5 sm:px-8 py-20 text-center text-sm text-[var(--color-ink-muted)]">
        Checking authentication state...
      </div>
    );
  }

  // State 1: Unauthenticated visitor
  if (!user) {
    return (
      <div className="max-w-[560px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 sm:p-10">
          <p className="text-xs font-medium text-[var(--color-ink-subtle)] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Protected administrator area
          </p>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">
            Craftlane admin sign-in
          </h1>
          <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
            Sign in with Google to verify your administrator identity. Only the single configured Firebase UID in <span className="font-mono-tabular text-xs">firestore.rules</span> can access management tools or modify website content. Public registration is disabled.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-md border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]"
            >
              {authError}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button onClick={() => void signInWithGoogle()} size="lg">
              Sign in with Google
            </Button>
            <ButtonLink to="/" variant="ghost" size="lg">
              Back to website
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  // State 2: Verifying authorization against Firestore rules
  if (checkingAdmin) {
    return (
      <div className="max-w-[720px] mx-auto px-5 sm:px-8 py-20 text-center text-sm text-[var(--color-ink-muted)]">
        Verifying administrator permissions with Firestore...
      </div>
    );
  }

  // State 3: Signed in, NOT the single authorized admin UID (or UID not configured yet)
  if (!isAdmin) {
    return (
      <div className="max-w-[680px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-7 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="w-5 h-5 text-[var(--color-warning)] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Access denied</h1>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                This Google account is signed in, but Firestore Security Rules do not recognize it as the authorized Craftlane administrator. All administrative reads and writes remain disabled.
              </p>
            </div>
          </div>

          <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 space-y-3 text-sm">
            <div>
              <p className="text-xs text-[var(--color-ink-subtle)]">Signed-in account</p>
              <p className="font-medium text-[var(--color-ink)] break-all">
                {user.email || 'No email available'}
                {user.emailVerified ? ' · Verified' : ' · Unverified email'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-ink-subtle)] mb-1">Your Firebase UID</p>
              <div className="flex items-center gap-2">
                <code className="font-mono-tabular text-xs bg-[var(--color-surface)] border border-[var(--color-border)] rounded px-3 py-2 flex-1 truncate">
                  {user.uid}
                </code>
                <Button size="sm" variant="secondary" onClick={() => void handleCopyUid()}>
                  {copiedUid ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy UID
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="text-xs text-[var(--color-ink-muted)] space-y-1.5 leading-relaxed">
            <p className="font-semibold text-[var(--color-ink)]">First-time owner setup</p>
            <p>
              1. Copy your Firebase UID above and paste it into <span className="font-mono-tabular">function adminUid()</span> inside <span className="font-mono-tabular">firestore.rules</span> (or share it in chat so I can configure and redeploy the rules for you).
            </p>
            <p>
              2. Make sure your Google email is verified and click &ldquo;Re-check authorization&rdquo; after rules are deployed.
            </p>
            <p>
              If you are not the site owner, sign out below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button size="sm" variant="secondary" onClick={() => void recheckAdmin()}>
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Re-check authorization
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void signOutUser()}>
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // State 4: Single Authorized Administrator
  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'portfolio', label: `Portfolio (${workspace.projects.length})` },
    { id: 'services', label: `Services (${workspace.services.length})` },
    { id: 'pricing', label: `Pricing (${workspace.pricing.length})` },
    { id: 'settings', label: 'Settings' },
    { id: 'enquiries', label: `Enquiries (${workspace.enquiries.length})` },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <p className="text-xs font-medium text-[var(--color-success)] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Authorized administrator · {user.email}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Craftlane admin dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void refreshAll()}
            disabled={loadingData}
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            {loadingData ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void signOutUser()}>
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-5">
          <p className="text-xs text-[var(--color-ink-subtle)]">Projects</p>
          <p className="mt-1.5 text-2xl font-bold font-mono-tabular">{workspace.projects.length}</p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-5">
          <p className="text-xs text-[var(--color-ink-subtle)]">Services</p>
          <p className="mt-1.5 text-2xl font-bold font-mono-tabular">{workspace.services.length}</p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-5">
          <p className="text-xs text-[var(--color-ink-subtle)]">Pricing items</p>
          <p className="mt-1.5 text-2xl font-bold font-mono-tabular">{workspace.pricing.length}</p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-5">
          <p className="text-xs text-[var(--color-ink-subtle)]">Enquiries</p>
          <p className="mt-1.5 text-2xl font-bold font-mono-tabular">{workspace.enquiries.length}</p>
        </div>
      </div>

      {dataError && (
        <div
          role="alert"
          className="rounded-md border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]"
        >
          {dataError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--color-canvas-subtle)] border border-[var(--color-border)]"
      >
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors min-h-[36px] ${
                active
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Active Manager */}
      <div>
        {tab === 'portfolio' && (
          <ProjectsManager projects={workspace.projects} onChanged={refreshAll} />
        )}
        {tab === 'services' && (
          <ServicesManager services={workspace.services} onChanged={refreshAll} />
        )}
        {tab === 'pricing' && (
          <PricingManager pricing={workspace.pricing} onChanged={refreshAll} />
        )}
        {tab === 'settings' && (
          <SettingsManager settings={workspace.settings} onChanged={refreshAll} />
        )}
        {tab === 'enquiries' && (
          <EnquiriesManager
            enquiries={workspace.enquiries}
            onChanged={refreshAll}
            loading={loadingData}
            error={dataError}
          />
        )}
      </div>
    </div>
  );
}
