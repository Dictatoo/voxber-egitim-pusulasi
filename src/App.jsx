import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FolderOpen,
  Layers,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Tag,
} from 'lucide-react';
import catalog from './data/publicCatalog.json';

const LOGO_URL = `${import.meta.env.BASE_URL}voxber-logo.webp`;
const THEME_KEY = 'voxber_theme';
const SIDEBAR_KEY = 'voxber_sidebar_collapsed';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access errors
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getInitialSidebarCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('programs');
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('ALL');
  const [packageFilter, setPackageFilter] = useState('all');
  const [expandedCodes, setExpandedCodes] = useState(() => new Set());
  const [theme, setTheme] = useState(getInitialTheme);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialSidebarCollapsed);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const themeColorMeta = document.querySelector('meta[name="theme-color"]:not([media])')
      || document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#000000' : '#f2f2f7');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed));
    } catch {
      // ignore storage access errors
    }
  }, [sidebarCollapsed]);

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // ignore storage access errors
    }
  };

  const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');

  const filteredPrograms = useMemo(() => {
    return catalog.programs.filter((prog) => {
      if (selectedDomain !== 'ALL' && prog.domain !== selectedDomain) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        prog.code,
        prog.name,
        prog.domain,
        ...prog.sets.map((s) => `${s.title} ${s.contentSummary || ''}`),
      ]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, selectedDomain]);

  const filteredPackages = useMemo(() => {
    const all = catalog.printPackages || [];
    return all.filter((pk) => {
      if (packageFilter === 'alana_gore' && pk.groupType !== 'alana_gore') {
        return false;
      }
      if (packageFilter === 'formata_gore' && pk.groupType === 'alana_gore') {
        return false;
      }
      if (!normalizedQuery) return true;
      const hay = [pk.title, ...(pk.codes || [])]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery, packageFilter]);

  const toggleProgram = (code) => {
    setExpandedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const expandAllVisible = () => {
    setExpandedCodes(new Set(filteredPrograms.map((p) => p.code)));
  };

  const collapseAll = () => {
    setExpandedCodes(new Set());
  };

  const selectDomainAndShowPrograms = (domainName) => {
    setSelectedDomain(domainName);
    setActiveTab('programs');
  };

  return (
    <div className={`hig-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* macOS-style Glass Sidebar (>= 900px) */}
      <aside
        className={`hig-sidebar glass-surface ${sidebarCollapsed ? 'collapsed' : ''}`}
        aria-label="Gezinme Menüsü"
      >
        <div className="hig-sidebar-brand">
          <div className="hig-sidebar-brand-left">
            <div className="hig-brand-icon" aria-hidden="true">
              <img src={LOGO_URL} alt="" className="hig-brand-logo" />
            </div>
            <span className="hig-brand-name">{catalog.brand}</span>
          </div>
          <button
            type="button"
            className="hig-icon-btn hig-sidebar-toggle"
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu küçült'}
            title={sidebarCollapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu küçült'}
            onClick={() => setSidebarCollapsed((prev) => !prev)}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={18} aria-hidden="true" />
            )}
          </button>
        </div>

        <button
          type="button"
          className={`hig-sidebar-row ${activeTab === 'programs' && selectedDomain === 'ALL' ? 'active' : ''}`}
          aria-current={activeTab === 'programs' && selectedDomain === 'ALL' ? 'page' : undefined}
          aria-label="Program Setleri"
          title="Program Setleri"
          onClick={() => selectDomainAndShowPrograms('ALL')}
        >
          <span className="hig-sidebar-row-left">
            <BookOpen size={18} aria-hidden="true" />
            <span>Program Setleri</span>
          </span>
          <span className="hig-sidebar-count">{catalog.summary.setCount}</span>
        </button>

        <button
          type="button"
          className={`hig-sidebar-row ${activeTab === 'packages' ? 'active' : ''}`}
          aria-current={activeTab === 'packages' ? 'page' : undefined}
          aria-label="Toplu Baskı"
          title="Toplu Baskı"
          onClick={() => setActiveTab('packages')}
        >
          <span className="hig-sidebar-row-left">
            <Package size={18} aria-hidden="true" />
            <span>Toplu Baskı</span>
          </span>
          <span className="hig-sidebar-count">{catalog.summary.packageCount}</span>
        </button>

        <div className="hig-sidebar-domains">
          <div className="hig-sidebar-section">Beceri Alanları</div>
          {catalog.domains.map((dom) => {
            const isCurrent = activeTab === 'programs' && selectedDomain === dom.name;
            return (
              <button
                key={dom.name}
                type="button"
                className={`hig-sidebar-row ${isCurrent ? 'active' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => selectDomainAndShowPrograms(dom.name)}
                title={dom.name}
              >
                <span className="hig-sidebar-row-left">
                  <Layers size={16} aria-hidden="true" />
                  <span>{dom.name}</span>
                </span>
                <span className="hig-sidebar-count">{dom.programCount}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="hig-main">
        {/* Sticky Glass Toolbar */}
        <header className="hig-toolbar glass-surface">
          <div className="hig-toolbar-left">
            <div className="hig-brand">
              <div className="hig-brand-icon" aria-hidden="true">
                <img src={LOGO_URL} alt="" className="hig-brand-logo" />
              </div>
              <span className="hig-brand-name">{catalog.brand}</span>
            </div>
          </div>

          <div className="hig-toolbar-actions">
            <div className="hig-theme-switch" role="group" aria-label="Tema seçimi">
              <button
                type="button"
                className={`hig-theme-opt ${theme === 'light' ? 'active' : ''}`}
                aria-pressed={theme === 'light'}
                aria-label="Açık tema"
                title="Açık tema"
                onClick={() => handleThemeChange('light')}
              >
                <Sun size={15} aria-hidden="true" />
                <span>Açık</span>
              </button>
              <button
                type="button"
                className={`hig-theme-opt ${theme === 'dark' ? 'active' : ''}`}
                aria-pressed={theme === 'dark'}
                aria-label="Koyu tema"
                title="Koyu tema"
                onClick={() => handleThemeChange('dark')}
              >
                <Moon size={15} aria-hidden="true" />
                <span>Koyu</span>
              </button>
            </div>

            <a
              className="hig-btn hig-btn-prominent"
              href={catalog.driveFolderUrl}
              target="_blank"
              rel="noreferrer"
            >
              <FolderOpen size={18} aria-hidden="true" />
              <span>Drive Klasörünü Aç</span>
            </a>
          </div>
        </header>

        <main className="hig-content">
          <div className="hig-hero">
            <h1 className="hig-large-title">
              {activeTab === 'programs'
                ? selectedDomain === 'ALL'
                  ? 'Öğretim Setleri'
                  : selectedDomain
                : 'Toplu Baskı Paketleri'}
            </h1>
            <p className="hig-subtitle">
              {catalog.summary.domainCount} beceri alanı ·{' '}
              {catalog.summary.programCount} program ·{' '}
              {catalog.summary.setCount} öğretim seti ·{' '}
              {catalog.summary.packageCount} baskı paketi
            </p>
          </div>

          <div className="hig-search-wrap">
            <Search size={18} className="hig-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="hig-field"
              aria-label="Materyal ara"
              placeholder="Kod, program, set adı veya içerik ara (ör. Taşıtlar, 0-5, İD.010)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {activeTab === 'programs' && (
            <>
              <div className="hig-mobile-domain-wrap">
                <select
                  className="hig-select"
                  aria-label="Beceri Alanı Seç"
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                >
                  <option value="ALL">
                    Tüm Beceri Alanları ({catalog.summary.programCount} program)
                  </option>
                  {catalog.domains.map((dom) => (
                    <option key={dom.name} value={dom.name}>
                      {dom.name} ({dom.programCount})
                    </option>
                  ))}
                </select>
              </div>

              <div className="hig-list-header">
                <span>{filteredPrograms.length} program</span>
                <div className="hig-list-actions">
                  <button
                    type="button"
                    className="hig-link-btn"
                    onClick={expandAllVisible}
                  >
                    Tümünü Aç
                  </button>
                  <button
                    type="button"
                    className="hig-link-btn"
                    onClick={collapseAll}
                  >
                    Tümünü Kapat
                  </button>
                </div>
              </div>

              {filteredPrograms.length === 0 ? (
                <div className="hig-grouped-list" style={{ padding: 24, textAlign: 'center' }}>
                  <p className="hig-subtitle">
                    Arama ölçütüne uygun materyal bulunamadı.
                  </p>
                </div>
              ) : (
                <div className="hig-grouped-list">
                  {filteredPrograms.map((prog) => {
                    const isOpen =
                      expandedCodes.has(prog.code) || Boolean(normalizedQuery);
                    return (
                      <section key={prog.code} className="hig-group-item">
                        <button
                          type="button"
                          className="hig-row-btn"
                          aria-expanded={isOpen}
                          onClick={() => toggleProgram(prog.code)}
                        >
                          <div className="hig-row-main">
                            <div className="hig-row-kicker">
                              <span className="hig-code-pill">{prog.code}</span>
                              <span>{prog.domain}</span>
                              {prog.cardSizeCm && <span>· {prog.cardSizeCm}</span>}
                            </div>
                            <h2 className="hig-row-title">{prog.name}</h2>
                          </div>

                          <span className="hig-row-trailing">
                            <span>{prog.sets.length} set</span>
                            {isOpen ? (
                              <ChevronDown size={18} className="hig-chevron" aria-hidden="true" />
                            ) : (
                              <ChevronRight size={18} className="hig-chevron" aria-hidden="true" />
                            )}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="hig-program-panel">
                            {prog.sets.length > 0 && (
                              <div className="hig-sets-grid">
                                {prog.sets.map((s) => (
                                  <article key={s.id} className="hig-card">
                                    {s.thumbUrl && (
                                      <a
                                        className="hig-thumb"
                                        href={s.previewUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`${s.title} önizle`}
                                      >
                                        <img
                                          src={s.thumbUrl}
                                          alt={s.title}
                                          loading="lazy"
                                        />
                                      </a>
                                    )}
                                    <div className="hig-card-body">
                                      <h3 className="hig-card-title">{s.title}</h3>
                                      {s.contentSummary && (
                                        <p className="hig-card-summary">
                                          {s.contentSummary}
                                        </p>
                                      )}
                                      <div className="hig-card-meta">
                                        {s.sizeMb} MB · PDF
                                      </div>
                                      <div className="hig-card-actions">
                                        <a
                                          className="hig-btn hig-btn-tinted"
                                          href={s.previewUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          <Eye size={16} aria-hidden="true" />
                                          <span>Önizle</span>
                                        </a>
                                        <a
                                          className="hig-btn hig-btn-plain"
                                          href={s.downloadUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          <Download size={16} aria-hidden="true" />
                                          <span>İndir</span>
                                        </a>
                                      </div>
                                    </div>
                                  </article>
                                ))}
                              </div>
                            )}

                            {prog.externalLinks?.length > 0 && (
                              <div className="hig-ext-strip">
                                <span className="hig-ext-label">
                                  Harici Kaynak (sobe.org.tr):
                                </span>
                                {prog.externalLinks.map((ext) => (
                                  <a
                                    key={ext.url}
                                    className="hig-ext-link"
                                    href={ext.url}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <ExternalLink size={12} aria-hidden="true" />
                                    <span>{ext.title}</span>
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {activeTab === 'packages' && (
            <>
              <div
                className="hig-segmented"
                role="tablist"
                aria-label="Paket Türü"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={packageFilter === 'all'}
                  className={`hig-segment ${packageFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setPackageFilter('all')}
                >
                  Tümü
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={packageFilter === 'alana_gore'}
                  className={`hig-segment ${packageFilter === 'alana_gore' ? 'active' : ''}`}
                  onClick={() => setPackageFilter('alana_gore')}
                >
                  Alana Göre
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={packageFilter === 'formata_gore'}
                  className={`hig-segment ${packageFilter === 'formata_gore' ? 'active' : ''}`}
                  onClick={() => setPackageFilter('formata_gore')}
                >
                  Formata Göre
                </button>
              </div>

              {catalog.labelsPdf && (
                <>
                  <div className="hig-list-header">
                    <span>
                      <Tag size={13} style={{ verticalAlign: 'text-bottom' }} aria-hidden="true" />{' '}
                      Sınıf Dolabı &amp; Kutu Etiketleri
                    </span>
                  </div>
                  <div className="hig-sets-grid" style={{ marginBottom: 20, paddingTop: 0 }}>
                    <article className="hig-card">
                      {catalog.labelsPdf.thumbUrl && (
                        <a
                          className="hig-thumb"
                          href={catalog.labelsPdf.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${catalog.labelsPdf.title} önizle`}
                        >
                          <img
                            src={catalog.labelsPdf.thumbUrl}
                            alt={catalog.labelsPdf.title}
                            loading="lazy"
                          />
                        </a>
                      )}
                      <div className="hig-card-body">
                        <h3 className="hig-card-title">{catalog.labelsPdf.title}</h3>
                        <div className="hig-card-meta">
                          {catalog.labelsPdf.totalPages} sayfa ·{' '}
                          {catalog.labelsPdf.sizeMb} MB
                        </div>
                        <div className="hig-card-actions">
                          <a
                            className="hig-btn hig-btn-tinted"
                            href={catalog.labelsPdf.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Eye size={16} aria-hidden="true" />
                            <span>Önizle</span>
                          </a>
                          <a
                            className="hig-btn hig-btn-plain"
                            href={catalog.labelsPdf.downloadUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Download size={16} aria-hidden="true" />
                            <span>İndir</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  </div>
                </>
              )}

              <div className="hig-list-header">
                <span>{filteredPackages.length} baskı paketi</span>
              </div>
              <div className="hig-sets-grid" style={{ paddingTop: 0 }}>
                {filteredPackages.map((pk) => (
                  <article key={pk.id} className="hig-card">
                    {pk.thumbUrl && (
                      <a
                        className="hig-thumb"
                        href={pk.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${pk.title} önizle`}
                      >
                        <img src={pk.thumbUrl} alt={pk.title} loading="lazy" />
                      </a>
                    )}
                    <div className="hig-card-body">
                      <h3 className="hig-card-title">{pk.title}</h3>
                      {pk.codes?.length > 0 && (
                        <p className="hig-card-summary">
                          Programlar: {pk.codes.slice(0, 6).join(', ')}
                          {pk.codes.length > 6 ? ` +${pk.codes.length - 6}` : ''}
                        </p>
                      )}
                      <div className="hig-card-meta">
                        {pk.setCount} set · {pk.totalPages} sayfa · {pk.sizeMb} MB
                      </div>
                      <div className="hig-card-actions">
                        <a
                          className="hig-btn hig-btn-tinted"
                          href={pk.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Eye size={16} aria-hidden="true" />
                          <span>Önizle</span>
                        </a>
                        <a
                          className="hig-btn hig-btn-plain"
                          href={pk.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Download size={16} aria-hidden="true" />
                          <span>İndir</span>
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <footer className="hig-footer">
            Voxber Eğitim Pusulası — Özel Eğitim Materyal Arşivi. Salt-okunur
            görüntüleme ve indirme amaçlıdır.
          </footer>
        </main>
      </div>

      {/* iOS-style Floating Glass Tab Bar (< 900px) */}
      <nav className="hig-tabbar glass-surface" aria-label="Ana Sekmeler">
        <button
          type="button"
          className={`hig-tab ${activeTab === 'programs' ? 'active' : ''}`}
          aria-current={activeTab === 'programs' ? 'page' : undefined}
          onClick={() => setActiveTab('programs')}
        >
          <BookOpen size={20} aria-hidden="true" />
          <span>Setler</span>
        </button>
        <button
          type="button"
          className={`hig-tab ${activeTab === 'packages' ? 'active' : ''}`}
          aria-current={activeTab === 'packages' ? 'page' : undefined}
          onClick={() => setActiveTab('packages')}
        >
          <Package size={20} aria-hidden="true" />
          <span>Paketler</span>
        </button>
      </nav>
    </div>
  );
}
