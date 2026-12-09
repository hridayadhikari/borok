import React from 'react';
import { Award, Bookmark, Trash2, Download, RotateCcw, Volume2 } from 'lucide-react';
import { uiTranslations } from '../data/uiTranslations';

export default function ProgressDashboard({ 
  completedLessons = [], 
  totalLessons = 28, 
  bookmarks = [], 
  onRemoveBookmark, 
  onResetProgress, 
  onExportData, 
  onSpeak,
  lang
}) {
  const t = uiTranslations[lang] || uiTranslations.en;
  const percentage = Math.round((completedLessons.length / totalLessons) * 100);

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1rem' }}>
      
      {/* Banner */}
      <div className="card-base" style={{ marginBottom: '2rem', backgroundColor: 'var(--surface-cream)' }}>
        <span className="eyebrow">Personal Learner Hub</span>
        <h2 style={{ fontSize: '1.8rem', marginTop: '0.2rem', marginBottom: '0.5rem' }}>
          Your Kokborok Learning Progress
        </h2>
        <p style={{ color: '#5C4A3C', fontSize: '0.95rem' }}>
          Track your lesson completions, quiz performance, and saved vocabulary bookmarks.
        </p>
      </div>

      {/* Top Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>

        {/* Lessons Completed Metric */}
        <div className="card-base" style={{ borderLeft: '5px solid var(--accent-forest-green)', backgroundColor: 'var(--surface-card)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Award size={22} color="var(--accent-forest-green)" />
            <span className="eyebrow" style={{ color: 'var(--accent-forest-green)' }}>Curriculum Mastery</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', fontFamily: 'var(--font-heading)', color: 'var(--accent-forest-green)' }}>
            {completedLessons.length} / {totalLessons}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#665544', marginTop: '0.2rem' }}>
            {percentage}% of all Kokborok lessons completed
          </div>
        </div>

        {/* Bookmarks Metric */}
        <div className="card-base" style={{ borderLeft: '5px solid var(--accent-maroon)', backgroundColor: 'var(--surface-card)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Bookmark size={22} color="var(--accent-maroon)" />
            <span className="eyebrow" style={{ color: 'var(--accent-maroon)' }}>Saved Words</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', fontFamily: 'var(--font-heading)', color: 'var(--accent-maroon)' }}>
            {bookmarks.length} Words
          </div>
          <div style={{ fontSize: '0.8rem', color: '#665544', marginTop: '0.2rem' }}>
            Bookmarked for fast review
          </div>
        </div>

      </div>

      {/* BOOKMARKS MANAGER */}
      <div className="card-base" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.3rem', color: 'var(--accent-deep-maroon)', marginBottom: '1rem' }}>
          Saved Vocabulary Bookmarks ({bookmarks.length})
        </h3>

        {bookmarks.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: '#665544' }}>
            No bookmarked words yet! Click the bookmark icon on any flashcard or dictionary item to save it here.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
            {bookmarks.map((item, idx) => (
              <div key={idx} className="card-base" style={{ backgroundColor: 'var(--surface-cream)', padding: '1rem', borderLeft: '4px solid var(--accent-ochre)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', fontFamily: 'var(--font-heading)', color: 'var(--accent-deep-maroon)' }}>
                      {item.kokborok}
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-ink)' }}>
                      {item.english}
                    </div>
                    {item.bengali && (
                      <div style={{ fontSize: '0.8rem', color: '#665544' }}>
                        {item.bengali}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    <button 
                      onClick={() => onSpeak(item.kokborok)}
                      className="btn-secondary" 
                      style={{ padding: '0.25rem 0.5rem' }}
                    >
                      <Volume2 size={14} />
                    </button>
                    <button 
                      onClick={() => onRemoveBookmark(item.kokborok)}
                      className="btn-secondary" 
                      style={{ padding: '0.25rem 0.5rem', color: 'var(--accent-maroon)' }}
                      title="Remove Bookmark"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DATA MANAGEMENT & BACKUP */}
      <div className="card-base" style={{ backgroundColor: 'var(--surface-card)' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--accent-deep-maroon)', marginBottom: '0.75rem' }}>
          Data Backup & Management
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#665544', marginBottom: '1.25rem' }}>
          All progress data is stored locally in your browser for fast offline access. You can export your data JSON as a backup or reset progress.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button onClick={onExportData} className="btn-secondary">
            <Download size={16} /> {t.exportData}
          </button>

          <button onClick={onResetProgress} className="btn-secondary" style={{ color: 'var(--accent-maroon)', borderColor: 'var(--accent-maroon)' }}>
            <RotateCcw size={16} /> {t.resetProgress}
          </button>
        </div>
      </div>

    </div>
  );
}
