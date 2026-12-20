import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getRepositoryStatus } from '../config/firebaseStatus';
import { DEFAULT_SITE_SETTINGS, loadPublicContent } from '../services/craftlaneService';
import type { PricingItem, Project, RepositoryStatus, ServiceItem, SiteSettings } from '../types';

interface ContentContextValue {
  projects: Project[];
  services: ServiceItem[];
  pricing: PricingItem[];
  settings: SiteSettings;
  status: RepositoryStatus;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [pricing, setPricing] = useState<PricingItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [status, setStatus] = useState<RepositoryStatus>(() => getRepositoryStatus());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    setStatus(getRepositoryStatus());
    try {
      const payload = await loadPublicContent();
      setProjects(payload.projects);
      setServices(payload.services);
      setPricing(payload.pricing);
      setSettings(payload.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <ContentContext.Provider
      value={{ projects, services, pricing, settings, status, loading, error, refresh }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used inside ContentProvider.');
  }
  return ctx;
}
