import { Accessibility, Volume2, X } from 'lucide-react';
import { useEffect } from 'react';

export interface A11ySettings {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  screenReaderVerbose: boolean;
}

interface AccessibilityModalProps {
  open: boolean;
  settings: A11ySettings;
  lastAnnouncement: string;
  onClose: () => void;
  onChange: (next: A11ySettings) => void;
  onSpeakSample: () => void;
}

export function AccessibilityModal({
  open,
  settings,
  lastAnnouncement,
  onClose,
  onChange,
  onSpeakSample,
}: AccessibilityModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggles: Array<{
    key: keyof A11ySettings;
    title: string;
    description: string;
  }> = [
    {
      key: 'highContrast',
      title: 'High-Contrast Palette',
      description: 'Increases foreground-to-background contrast across all cards and controls.',
    },
    {
      key: 'largeText',
      title: 'Readable Text Scale (112%)',
      description: 'Enlarges body copy, product titles, and form labels for easier reading.',
    },
    {
      key: 'reducedMotion',
      title: 'Reduce Motion',
      description: 'Disables hover scale transitions and smooth-scroll animations.',
    },
    {
      key: 'screenReaderVerbose',
      title: 'Verbose Screen Reader Announcements',
      description: 'Broadcasts detailed filter counts, price matches, and cart updates via ARIA live regions.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-dark/55 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-modal-title"
        className="w-full max-w-lg bg-cream border border-sand-deep rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-sand-deep flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Accessibility className="w-5 h-5 text-espresso" aria-hidden="true" />
            <h2 id="a11y-modal-title" className="font-serif text-2xl font-semibold text-espresso-dark">
              Inclusive Accessibility
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close accessibility preferences"
            className="w-10 h-10 rounded-full hover:bg-sand flex items-center justify-center text-espresso-dark"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {toggles.map((item) => {
            const checked = settings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-sand/45 border border-sand-deep"
              >
                <div>
                  <p className="text-sm font-semibold text-espresso-dark">{item.title}</p>
                  <p className="text-xs text-taupe mt-0.5">{item.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.title}
                  onClick={() => onChange({ ...settings, [item.key]: !checked })}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                    checked ? 'bg-espresso' : 'bg-sand-deep'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-cream transition-transform ${
                      checked ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}

          <div className="border-t border-sand-deep pt-4 space-y-2 text-xs text-taupe">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-espresso-dark">Keyboard Shortcuts</span>
              <button
                type="button"
                onClick={onSpeakSample}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Test Live Announcement</span>
              </button>
            </div>
            <p>
              Press <kbd className="px-1.5 py-0.5 bg-sand rounded border border-sand-deep font-mono">/</kbd> to focus search,{' '}
              <kbd className="px-1.5 py-0.5 bg-sand rounded border border-sand-deep font-mono">Esc</kbd> to close drawers.
            </p>
            {lastAnnouncement && (
              <p className="text-[11px] text-taupe-muted">
                Latest announcement: “{lastAnnouncement}”
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
