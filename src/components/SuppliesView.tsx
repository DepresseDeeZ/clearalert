import React, { useRef, useState } from 'react';
import { Camera, Download, Minus, Plus } from 'lucide-react';
import { HouseholdProfile, Language, PhotoAuditResult, SupplyItem } from '../lib/types';
import { UI_COPY } from '../lib/i18n';
import { apiUrl } from '../lib/apiBase';
import { SpotlightCard } from './ui/AceternityPrimitives';

interface SuppliesViewProps {
  supplies: SupplyItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onApplyDetected: (items: PhotoAuditResult['detected']) => void;
  profile: HouseholdProfile;
  language: Language;
  onMarkCheckedNow: () => void;
  onChangeInterval: (days: 30 | 90) => void;
}

export const SuppliesView: React.FC<SuppliesViewProps> = ({
  supplies,
  onUpdateQty,
  onApplyDetected,
  profile,
  language,
  onMarkCheckedNow,
  onChangeInterval,
}) => {
  const copy = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [auditResult, setAuditResult] = useState<PhotoAuditResult | null>(null);
  const [auditMode, setAuditMode] = useState<string>('');
  const [auditError, setAuditError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);

  const totalHave = supplies.reduce((sum, s) => sum + Math.min(s.have, s.target), 0);
  const totalTarget = Math.max(1, supplies.reduce((sum, s) => sum + s.target, 0));
  const readinessPct = Math.round((totalHave / totalTarget) * 100);

  const daysSinceCheck = Math.max(
    0,
    Math.floor((Date.now() - new Date(profile.lastStockCheck).getTime()) / (1000 * 60 * 60 * 24))
  );
  const daysUntilNext = Math.max(0, profile.checkIntervalDays - daysSinceCheck);

  const runPhotoAudit = async (dataUrl: string, mimeType: string) => {
    setScanning(true);
    setApplied(false);
    setAuditError(null);
    setAuditResult(null);
    try {
      const resp = await fetch(apiUrl('/api/audit-stock-photo'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          householdCount: profile.members.length,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.result) {
        setAuditError(data.error || 'Photo check unavailable. No items were guessed.');
        setAuditMode(resp.status === 503 ? 'Gemini not configured' : 'Error');
      } else {
        setAuditResult({
          summary: data.result.summary,
          detected: data.result.detected || [],
          recommendations: data.result.missing || data.result.recommendations || [],
        });
        setAuditMode(data.mode === 'live-gemini' ? `Gemini Vision (${data.model})` : 'Photo check');
      }
    } catch {
      setAuditError('Could not reach the photo check server right now. Update quantities manually below.');
      setAuditMode('Offline');
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setPreviewUrl(result);
      runPhotoAudit(result, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleExportCsv = () => {
    const headers = ['Item', 'Category', 'CurrentQty', 'TargetQty', 'Unit', 'ExpiresAt', 'Status'];
    const rows = supplies.map((s) => [
      `"${s.name.replace(/"/g, '""')}"`,
      s.category,
      s.have,
      s.target,
      s.unit,
      s.expiresAt || '',
      s.have >= s.target ? 'Ready' : 'Low',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clearalert-supplies-${profile.cityId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div data-tour="supplies-panel" className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-white">{copy.suppliesTitle}</h2>
          <p className="mt-1 font-mono-data text-[13px] text-zinc-400">
            {readinessPct}% ready · Next check in {daysUntilNext}d
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onChangeInterval(profile.checkIntervalDays === 30 ? 90 : 30)}
            className="inline-flex h-9 items-center rounded-lg border border-white/[0.10] bg-[#111113] px-3 text-[12.5px] font-medium text-zinc-300 hover:border-white/[0.20] hover:text-white cursor-pointer"
          >
            Every {profile.checkIntervalDays}d
          </button>
          <button
            onClick={onMarkCheckedNow}
            className="inline-flex h-9 items-center rounded-lg border border-white/[0.10] bg-[#111113] px-3 text-[12.5px] font-medium text-zinc-300 hover:border-white/[0.20] hover:text-white cursor-pointer"
          >
            Mark checked
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 text-[12.5px] font-semibold text-zinc-950 hover:bg-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Inventory Ledger */}
        <SpotlightCard className="p-5 lg:col-span-7">
          <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${readinessPct}%` }}
            />
          </div>

          <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
            {supplies.map((s) => {
              const ready = s.have >= s.target;
              return (
                <div key={s.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-zinc-100 truncate">{s.name}</div>
                    <div className="font-mono-data text-[11.5px] text-zinc-500">
                      {s.category}
                      {s.expiresAt ? ` · exp ${s.expiresAt}` : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => onUpdateQty(s.id, -1)}
                      aria-label={`Decrease ${s.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.10] bg-[#09090B] text-zinc-300 hover:border-white/[0.25] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span
                      className={`font-mono-data min-w-[82px] whitespace-nowrap text-center text-[13px] font-medium ${
                        ready ? 'text-emerald-400' : 'text-zinc-200'
                      }`}
                    >
                      {s.have}/{s.target} {s.unit}
                    </span>
                    <button
                      onClick={() => onUpdateQty(s.id, 1)}
                      aria-label={`Increase ${s.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.10] bg-[#09090B] text-zinc-300 hover:border-white/[0.25] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Photo Check */}
        <SpotlightCard className="p-5 lg:col-span-5 space-y-4">
          <div>
            <h3 className="text-[15px] font-semibold text-white">Pantry photo check</h3>
            <p className="mt-1 text-[13px] text-zinc-400">
              Upload a photo of your water, food, and medicine shelf to check what is missing for 72 hours.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={scanning}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-zinc-900 text-[13.5px] font-medium text-zinc-100 hover:border-white/[0.25] hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            <Camera className="h-4 w-4 text-zinc-400" />
            {scanning ? 'Checking photo...' : 'Upload supply photo'}
          </button>

          {previewUrl && (
            <img
              src={previewUrl}
              alt="Uploaded supplies"
              className="h-44 w-full rounded-xl border border-white/[0.08] object-cover"
            />
          )}

          {auditError && (
            <div className="rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/10 p-3.5 text-[12.5px] text-[#F59E0B]">
              {auditError}
            </div>
          )}

          {auditResult && (
            <div className="space-y-3 rounded-xl border border-white/[0.07] bg-[#09090B] p-4">
              <div className="flex items-center justify-between text-[11.5px] font-mono-data text-zinc-500">
                <span>Result</span>
                <span>{auditMode}</span>
              </div>
              <p className="text-[13px] leading-relaxed text-zinc-300">{auditResult.summary}</p>
              {auditResult.detected.length > 0 && (
                <button
                  onClick={() => {
                    onApplyDetected(auditResult.detected);
                    setApplied(true);
                  }}
                  className="inline-flex h-8 w-full items-center justify-center rounded-lg bg-zinc-100 text-[12px] font-semibold text-zinc-950 hover:bg-white cursor-pointer"
                >
                  {applied ? 'Applied to list' : `Apply ${auditResult.detected.length} detected items`}
                </button>
              )}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
};
