/**
 * AdminBackup.tsx — Backup & Recovery admin tab.
 * Features:
 *  • Manual full database backup (download JSON)
 *  • Manual localStorage backup (download JSON)
 *  • Save snapshot to Supabase site_settings
 *  • Restore from uploaded JSON file
 *  • View last backup timestamp
 */
import { useState, useRef, useEffect } from 'react';
import { Download, Upload, Save, RefreshCw, CheckCircle, AlertCircle, Clock, Database, HardDrive } from 'lucide-react';
import {
  collectBackupSnapshot,
  collectLocalBackup,
  downloadJson,
  saveBackupToSettings,
  restoreFromSnapshot,
  fetchLatestBackupMeta,
  BackupSnapshot,
} from '../lib/backup';

const NAVY = '#0F2044';

function formatDate(iso: string | null): string {
  if (!iso) return 'Never';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return iso; }
}

interface AdminBackupProps {
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function AdminBackup({ showToast }: AdminBackupProps) {
  const [loading,     setLoading]    = useState(false);
  const [restoring,   setRestoring]  = useState(false);
  const [backupMeta,  setBackupMeta] = useState<{ created_at: string | null; size_kb: number } | null>(null);
  const [restoreLog,  setRestoreLog] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchLatestBackupMeta().then(setBackupMeta);
  }, []);

  // ── Full DB backup ─────────────────────────────────────────────────────────
  const handleFullBackup = async () => {
    setLoading(true);
    try {
      const snapshot = await collectBackupSnapshot();
      const filename = `enkaprime-backup-${new Date().toISOString().slice(0, 10)}.json`;
      downloadJson(snapshot, filename);
      await saveBackupToSettings(snapshot);
      const meta = await fetchLatestBackupMeta();
      setBackupMeta(meta);
      showToast('Full backup downloaded and saved to database');
    } catch (e: any) {
      showToast(e?.message || 'Backup failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── Local storage backup ───────────────────────────────────────────────────
  const handleLocalBackup = () => {
    try {
      const data = collectLocalBackup();
      downloadJson(data, `enkaprime-local-backup-${new Date().toISOString().slice(0, 10)}.json`);
      showToast('Local backup downloaded');
    } catch (e: any) {
      showToast(e?.message || 'Local backup failed', 'error');
    }
  };

  // ── Save snapshot to DB (without download) ─────────────────────────────────
  const handleSaveToDb = async () => {
    setLoading(true);
    try {
      const snapshot = await collectBackupSnapshot();
      const { ok, error } = await saveBackupToSettings(snapshot);
      if (!ok) throw new Error(error);
      const meta = await fetchLatestBackupMeta();
      setBackupMeta(meta);
      showToast('Backup saved to database');
    } catch (e: any) {
      showToast(e?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── Restore from JSON file ─────────────────────────────────────────────────
  const handleRestoreFile = async (file: File) => {
    if (!file) return;
    if (!confirm('⚠️ This will OVERWRITE existing data in your database with the contents of this backup file. Continue?')) return;
    setRestoring(true);
    setRestoreLog([]);
    try {
      const text = await file.text();
      const snapshot: BackupSnapshot = JSON.parse(text);
      if (!snapshot.version || !snapshot.created_at) {
        throw new Error('This does not appear to be a valid Enka Prime backup file.');
      }
      const { ok, errors } = await restoreFromSnapshot(snapshot);
      setRestoreLog(errors.length > 0 ? errors : ['Restore completed successfully.']);
      if (ok) {
        showToast('Database restored from backup');
      } else {
        showToast(`Restore completed with ${errors.length} error(s) — check log`, 'error');
      }
    } catch (e: any) {
      showToast(e?.message || 'Restore failed', 'error');
      setRestoreLog([e?.message || 'Unknown error']);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold" style={{ color: NAVY }}>Backup &amp; Recovery</h2>
        <p className="text-sm text-gray-500 mt-0.5">Download backups, save snapshots to the database, and restore from previous backups.</p>
      </div>

      {/* Last backup info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Clock size={18} className="text-blue-500 mt-0.5 flex-shrink-0" />
        <div>
          <div className="text-sm font-bold text-blue-800">Last Saved Backup</div>
          <div className="text-xs text-blue-700 mt-0.5">
            {backupMeta ? (
              <>
                {formatDate(backupMeta.created_at)}
                {backupMeta.size_kb > 0 && <span className="ml-2 text-blue-500">· {backupMeta.size_kb} KB</span>}
              </>
            ) : 'Loading…'}
          </div>
        </div>
      </div>

      {/* Backup actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Full database backup */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Database size={18} style={{ color: NAVY }} />
            <h3 className="font-bold" style={{ color: NAVY }}>Full Database Backup</h3>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed mb-5">
            Downloads a complete JSON snapshot of all Supabase data — settings, services, blogs, people, media, contacts and more. Also saves a copy to your database for quick recovery.
          </p>
          <div className="flex flex-col gap-2">
            <button onClick={handleFullBackup} disabled={loading}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 font-bold text-sm rounded-xl text-white disabled:opacity-60"
              style={{ background: NAVY }}>
              {loading ? <RefreshCw size={15} className="animate-spin" /> : <Download size={15} />}
              {loading ? 'Creating Backup…' : 'Download Full Backup'}
            </button>
            <button onClick={handleSaveToDb} disabled={loading}
              className="flex items-center justify-center gap-2 w-full px-4 py-2 font-bold text-sm rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-60">
              <Save size={14} /> Save Snapshot to Database
            </button>
          </div>
        </div>

        {/* Local storage backup */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <HardDrive size={18} style={{ color: NAVY }} />
            <h3 className="font-bold" style={{ color: NAVY }}>Local Browser Backup</h3>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed mb-5">
            Downloads all content currently stored in your browser's local storage — including any offline admin edits that haven't yet synced to the database.
          </p>
          <button onClick={handleLocalBackup}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 font-bold text-sm rounded-xl border border-gray-200 hover:bg-gray-50">
            <Download size={15} /> Download Local Backup
          </button>
        </div>
      </div>

      {/* Restore */}
      <div className="bg-white border border-orange-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Upload size={18} className="text-orange-500" />
          <h3 className="font-bold" style={{ color: NAVY }}>Restore from Backup File</h3>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-4">
          <p className="text-xs text-orange-800 leading-relaxed">
            <strong>⚠️ Warning:</strong> Restoring will overwrite your current database content with the data from the selected file. This action cannot be undone. Make sure you have a current backup before proceeding.
          </p>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">
          Select a <code className="bg-gray-100 px-1 rounded">.json</code> file previously downloaded from this page. The restore process will update all matching records in your Supabase database.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={() => fileRef.current?.click()} disabled={restoring}
            className="flex items-center justify-center gap-2 flex-1 px-4 py-3 font-bold text-sm rounded-xl border border-orange-300 text-orange-700 hover:bg-orange-50 disabled:opacity-60">
            {restoring ? <RefreshCw size={15} className="animate-spin" /> : <Upload size={15} />}
            {restoring ? 'Restoring…' : 'Choose Backup File'}
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleRestoreFile(f); }} />
        </div>

        {restoreLog.length > 0 && (
          <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Restore Log</p>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {restoreLog.map((line, i) => (
                <div key={i} className={`flex items-start gap-2 text-xs ${line.includes('error') || line.includes('Error') ? 'text-red-600' : 'text-green-700'}`}>
                  {line.includes('error') || line.includes('Error')
                    ? <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                    : <CheckCircle size={12} className="mt-0.5 flex-shrink-0" />}
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* How-to guide */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
        <h4 className="font-bold text-sm mb-3" style={{ color: NAVY }}>How Backup &amp; Recovery Works</h4>
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <div className="flex items-start gap-2">
            <span className="font-bold text-gray-400 w-5 flex-shrink-0">1.</span>
            <span><strong>Full Database Backup</strong> connects to Supabase and downloads every table into a single JSON file. Store this file somewhere safe (Google Drive, email, local folder).</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-gray-400 w-5 flex-shrink-0">2.</span>
            <span><strong>Local Backup</strong> captures any edits saved to your browser but not yet pushed to the database — useful before clearing browser data.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-gray-400 w-5 flex-shrink-0">3.</span>
            <span><strong>Save Snapshot to Database</strong> stores the backup inside the database itself (in <code className="bg-gray-200 px-0.5 rounded">site_settings</code>), so you can recover quickly without a file.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-gray-400 w-5 flex-shrink-0">4.</span>
            <span><strong>Restore</strong> by selecting any previously downloaded <code className="bg-gray-200 px-0.5 rounded">.json</code> backup file. The system will push every record back into your database.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
