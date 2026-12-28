import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FolderOpen,
  Moon,
  Package,
  Search,
  Sun,
  Tag,
} from 'lucide-react';
import catalog from './data/publicCatalog.json';

export default function App() {
  const [activeTab, setActiveTab] = useState('programs');
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('ALL');
  const [expandedCodes, setExpandedCodes] = useState(() => new Set());
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('voxber_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('voxber_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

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
        ...prog.sets.map((s) => s.title),
      ]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, selectedDomain]);

  const filteredPackages = useMemo(() => {
    const all = catalog.printPackages || [];
    if (!normalizedQuery) return all;
    return all.filter((pk) => {
      const hay = [pk.title, ...(pk.codes || [])]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const domainPackages = useMemo(
    () => filteredPackages.filter((p) => p.groupType === 'alana_gore'),
    [filteredPackages]
  );

  const formatPackages = useMemo(
    () => filteredPackages.filter((p) => p.groupType !== 'alana_gore'),
    [filteredPackages]
  );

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

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Compass size={22} />
            </div>
            <div>
              <h1 className="brand-title">{catalog.brand}</h1>
              <p className="brand-sub">Özel Eğitim Materyal &amp; Baskı Arşivi</p>
            </div>
          </div>

          <div className="topbar-actions">
            <a
              className="btn btn-primary"
              href={catalog.driveFolderUrl}
              target="_blank"
              rel="noreferrer"
            >
              <FolderOpen size={16} />
              <span>Drive Klasörünü Aç</span>
            </a>
            <button
              type="button"
              className="btn icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? 'Koyu Tema' : 'Açık Tema'}
              aria-label={theme === 'light' ? 'Koyu Tema' : 'Açık Tema'}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="stats-bar" aria-label="Arşiv Özeti">
          <div className="stat-card">
            <div className="stat-value">{catalog.summary.domainCount}</div>
            <div className="stat-label">Beceri Alanı</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{catalog.summary.programCount}</div>
            <div className="stat-label">Program</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{catalog.summary.setCount}</div>
            <div className="stat-label">Öğretim Seti (PDF)</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{catalog.summary.packageCount}</div>
            <div className="stat-label">Toplu Baskı Paketi</div>
          </div>
        </section>

        <section className="controls-card">
          <div className="tabs-row" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'programs'}
              className={`tab-btn ${activeTab === 'programs' ? 'active' : ''}`}
              onClick={() => setActiveTab('programs')}
            >
              <BookOpen size={16} />
              <span>Programlara Göre Setler ({catalog.summary.setCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'packages'}
              className={`tab-btn ${activeTab === 'packages' ? 'active' : ''}`}
              onClick={() => setActiveTab('packages')}
            >
              <Package size={16} />
              <span>
                Toplu Baskı Paketleri ({catalog.summary.packageCount} + Etiketler)
              </span>
            </button>
          </div>

          <div className="filter-row">
            <div className="search-box">
              <Search size={17} />
              <input
                type="search"
                className="input"
                placeholder="Kod, program adı, beceri alanı veya set ara (ör. İD.010, rakamlar)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            {activeTab === 'programs' && (
              <select
                className="select"
                aria-label="Beceri Alanı Filtresi"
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
            )}
          </div>

          {activeTab === 'programs' && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                fontSize: '0.84rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>
                Gösterilen: <strong>{filteredPrograms.length}</strong> program
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-sm" onClick={expandAllVisible}>
                  Tümünü Aç
                </button>
                <button type="button" className="btn btn-sm" onClick={collapseAll}>
                  Tümünü Kapat
                </button>
              </div>
            </div>
          )}
        </section>

        {activeTab === 'programs' && (
          <section className="program-list">
            {filteredPrograms.length === 0 ? (
              <div className="stat-card" style={{ textAlign: 'center', padding: 32 }}>
                Arama kriterine uygun program bulunamadı.
              </div>
            ) : (
              filteredPrograms.map((prog) => {
                const isOpen =
                  expandedCodes.has(prog.code) || Boolean(normalizedQuery);
                return (
                  <article key={prog.code} className="program-card">
                    <button
                      type="button"
                      className="program-header"
                      aria-expanded={isOpen}
                      onClick={() => toggleProgram(prog.code)}
                    >
                      <div className="program-meta">
                        <div className="badge-row">
                          <span className="badge badge-code">{prog.code}</span>
                          <span className="badge">{prog.domain}</span>
                          {prog.cardSizeCm && (
                            <span className="badge badge-code">
                              {prog.cardSizeCm}
                            </span>
                          )}
                        </div>
                        <h2 className="program-title">{prog.name}</h2>
                      </div>

                      <div className="program-right">
                        <span>{prog.sets.length} set</span>
                        {isOpen ? (
                          <ChevronDown size={18} />
                        ) : (
                          <ChevronRight size={18} />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="program-body">
                        {prog.sets.length > 0 && (
                          <div className="sets-grid">
                            {prog.sets.map((s) => (
                              <div key={s.id} className="set-card">
                                {s.thumbUrl && (
                                  <a
                                    className="thumb-link"
                                    href={s.previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    title={`${s.title} önizle`}
                                  >
                                    <img
                                      src={s.thumbUrl}
                                      alt={s.title}
                                      loading="lazy"
                                    />
                                  </a>
                                )}
                                <div className="set-info">
                                  <div className="set-title">{s.title}</div>
                                  <div className="set-sub">
                                    {s.sizeMb} MB · PDF
                                  </div>
                                  <div className="set-actions">
                                    <a
                                      className="btn btn-sm btn-primary"
                                      href={s.previewUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <Eye size={14} />
                                      <span>Önizle</span>
                                    </a>
                                    <a
                                      className="btn btn-sm"
                                      href={s.downloadUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <Download size={14} />
                                      <span>İndir</span>
                                    </a>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {prog.externalLinks?.length > 0 && (
                          <div className="ext-strip">
                            <span className="ext-label">
                              Harici Kaynak (sobe.org.tr):
                            </span>
                            {prog.externalLinks.map((ext) => (
                              <a
                                key={ext.url}
                                className="ext-pill"
                                href={ext.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <ExternalLink size={12} />
                                <span>{ext.title}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        )}

        {activeTab === 'packages' && (
          <section>
            {catalog.labelsPdf && (
              <>
                <h2 className="pkg-section-title">
                  <Tag size={16} style={{ verticalAlign: 'text-bottom' }} /> Sınıf
                  Dolabı &amp; Kutu Etiketleri
                </h2>
                <div className="pkg-grid" style={{ marginBottom: 18 }}>
                  <div className="pkg-card">
                    {catalog.labelsPdf.thumbUrl && (
                      <a
                        className="thumb-link"
                        href={catalog.labelsPdf.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={catalog.labelsPdf.thumbUrl}
                          alt={catalog.labelsPdf.title}
                          loading="lazy"
                        />
                      </a>
                    )}
                    <div className="set-info">
                      <div className="set-title">{catalog.labelsPdf.title}</div>
                      <div className="set-sub">
                        {catalog.labelsPdf.totalPages} sayfa ·{' '}
                        {catalog.labelsPdf.sizeMb} MB
                      </div>
                      <div className="set-actions">
                        <a
                          className="btn btn-sm btn-primary"
                          href={catalog.labelsPdf.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Eye size={14} />
                          <span>Önizle</span>
                        </a>
                        <a
                          className="btn btn-sm"
                          href={catalog.labelsPdf.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Download size={14} />
                          <span>İndir</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            <h2 className="pkg-section-title">
              Alana Göre Toplu Baskı Paketleri ({domainPackages.length})
            </h2>
            <div className="pkg-grid">
              {domainPackages.map((pk) => (
                <div key={pk.id} className="pkg-card">
                  {pk.thumbUrl && (
                    <a
                      className="thumb-link"
                      href={pk.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img src={pk.thumbUrl} alt={pk.title} loading="lazy" />
                    </a>
                  )}
                  <div className="set-info">
                    <div className="set-title">{pk.title}</div>
                    <div className="set-sub">
                      {pk.setCount} set · {pk.totalPages} sayfa · {pk.sizeMb} MB
                    </div>
                    <div className="set-actions">
                      <a
                        className="btn btn-sm btn-primary"
                        href={pk.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Eye size={14} />
                        <span>Önizle</span>
                      </a>
                      <a
                        className="btn btn-sm"
                        href={pk.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Download size={14} />
                        <span>İndir</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {formatPackages.length > 0 && (
              <>
                <h2 className="pkg-section-title">
                  Formata Göre Toplu Baskı Paketleri ({formatPackages.length})
                </h2>
                <div className="pkg-grid">
                  {formatPackages.map((pk) => (
                    <div key={pk.id} className="pkg-card">
                      {pk.thumbUrl && (
                        <a
                          className="thumb-link"
                          href={pk.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img src={pk.thumbUrl} alt={pk.title} loading="lazy" />
                        </a>
                      )}
                      <div className="set-info">
                        <div className="set-title">{pk.title}</div>
                        <div className="set-sub">
                          {pk.setCount} set · {pk.totalPages} sayfa · {pk.sizeMb} MB
                        </div>
                        <div className="set-actions">
                          <a
                            className="btn btn-sm btn-primary"
                            href={pk.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Eye size={14} />
                            <span>Önizle</span>
                          </a>
                          <a
                            className="btn btn-sm"
                            href={pk.downloadUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Download size={14} />
                            <span>İndir</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        Voxber Eğitim Pusulası — Özel Eğitim Materyal Arşivi. Salt-okunur
        görüntüleme ve indirme amaçlıdır.
      </footer>
    </div>
  );
}
