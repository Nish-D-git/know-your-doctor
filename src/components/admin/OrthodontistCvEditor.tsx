import { FileBadge2 } from 'lucide-react';
import { Input, Textarea } from '@/components/ui/Field';
import type { OrthodontistCvSection } from '@/types/portfolio';

const DEFAULT_CV: OrthodontistCvSection = {
  enabled: true,
  heading: 'Know Your Orthodontist',
  subtitle: 'Interactive Digital Curriculum Vitae — Qualifications, Specializations & Credentials',
  orthodontic_focus: '',
  clinical_highlights: [],
  languages_spoken: [],
  memberships_summary: '',
};

export function OrthodontistCvEditor({
  value,
  onChange,
  onJumpToSection,
}: {
  value?: OrthodontistCvSection;
  onChange: (next: OrthodontistCvSection) => void;
  onJumpToSection: (section: 'profile' | 'education' | 'experience' | 'treatments' | 'achievements' | 'clinic') => void;
}) {
  const cv = value ?? DEFAULT_CV;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-navy-900 text-teal-300">
              <FileBadge2 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-xl font-medium text-navy-950">
                Know Your Orthodontist (Digital CV)
              </h3>
              <p className="text-xs text-navy-500">
                Appears as an interactive, printable Digital CV section on your static public website.
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-navy-200 bg-surface px-3.5 py-1.5 text-xs font-semibold text-navy-800">
            <input
              type="checkbox"
              checked={cv.enabled !== false}
              onChange={(e) => onChange({ ...cv, enabled: e.target.checked })}
              className="h-3.5 w-3.5 rounded text-teal-600"
            />
            Show section on website
          </label>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Section Heading"
            value={cv.heading}
            onChange={(e) => onChange({ ...cv, heading: e.target.value })}
            placeholder="Know Your Orthodontist"
          />
          <Input
            label="Subtitle"
            value={cv.subtitle}
            onChange={(e) => onChange({ ...cv, subtitle: e.target.value })}
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Dental & Orthodontic Focus Summary"
              rows={3}
              value={cv.orthodontic_focus}
              onChange={(e) => onChange({ ...cv, orthodontic_focus: e.target.value })}
              placeholder="Summarize your orthodontic expertise, aligner/braces philosophy, or specialized focus."
            />
          </div>
          <Textarea
            label="Clinical Highlights (one per line)"
            rows={4}
            value={(cv.clinical_highlights ?? []).join('\n')}
            onChange={(e) =>
              onChange({
                ...cv,
                clinical_highlights: e.target.value
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean),
              })
            }
          />
          <div className="space-y-4">
            <Textarea
              label="Languages Spoken (one per line)"
              rows={2}
              value={(cv.languages_spoken ?? []).join('\n')}
              onChange={(e) =>
                onChange({
                  ...cv,
                  languages_spoken: e.target.value
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean),
                })
              }
            />
            <Input
              label="Memberships Summary Line"
              value={cv.memberships_summary}
              onChange={(e) => onChange({ ...cv, memberships_summary: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-teal-100 bg-teal-50/50 p-6">
        <h4 className="font-display text-lg font-medium text-navy-950">
          Linked CV Data (Automatically Synced)
        </h4>
        <p className="mt-1 text-xs text-navy-600">
          Your Digital CV automatically pulls your live saved details from these sections — edit any
          of them, then click <strong>Save Draft</strong> → <strong>Preview</strong> → <strong>Publish</strong>.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ['profile', 'Edit Name, Photo & Intro'],
              ['education', 'Edit Education'],
              ['treatments', 'Edit Specializations'],
              ['experience', 'Edit Experience'],
              ['achievements', 'Edit Awards & Memberships'],
              ['clinic', 'Edit Clinic & Contact'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onJumpToSection(id)}
              className="rounded-full border border-navy-200 bg-white px-4 py-2 text-xs font-semibold text-navy-800 transition hover:border-teal-500 hover:text-teal-800"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
