import { useEffect, useState, type FormEvent } from 'react';
import { Inbox, Trash2, Check, Archive, Lock, Mail, LogOut, ShieldCheck, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatReadableDate } from '@/lib/sanitize';
import { passwordChangeSchema } from '@/lib/validation';
import { deleteEnquiry, fetchEnquiries, updateEnquiryStatus } from '@/services/adminService';
import type { AppointmentEnquiryRecord } from '@/types/portfolio';

export function EnquiriesPanel() {
  const [items, setItems] = useState<AppointmentEnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  async function load() {
    setLoading(true);
    try {
      const data = await fetchEnquiries();
      setItems(data);
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not load enquiries',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function changeStatus(id: string, status: AppointmentEnquiryRecord['status']) {
    try {
      await updateEnquiryStatus(id, status);
      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
      notify({ tone: 'success', title: `Enquiry marked as ${status}` });
    } catch (err) {
      notify({ tone: 'error', title: 'Update failed', description: err instanceof Error ? err.message : undefined });
    }
  }

  async function remove(id: string) {
    try {
      await deleteEnquiry(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      notify({ tone: 'info', title: 'Enquiry deleted' });
    } catch (err) {
      notify({ tone: 'error', title: 'Delete failed', description: err instanceof Error ? err.message : undefined });
    }
  }

  if (loading) {
    return <p className="rounded-3xl bg-white p-8 text-center text-sm text-navy-500">Loading enquiries…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-navy-100 bg-white p-12 text-center shadow-soft">
        <Inbox className="mx-auto h-10 w-10 text-navy-300" />
        <h3 className="mt-3 font-display text-lg font-medium text-navy-900">No enquiries yet</h3>
        <p className="mt-1 text-xs text-navy-500">
          Appointment enquiries submitted through your public contact form appear privately here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <article key={item.id} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-medium text-navy-950">
                  {item.patient_name}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    item.status === 'new'
                      ? 'bg-teal-100 text-teal-800'
                      : item.status === 'contacted'
                        ? 'bg-navy-100 text-navy-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-navy-600">
                {item.phone} {item.email ? `· ${item.email}` : ''}
              </p>
            </div>
            <p className="text-[11px] font-medium text-navy-400">
              {formatReadableDate(item.created_at)}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-navy-600">
            {item.treatment_interest && (
              <span className="rounded-full bg-surface px-3 py-1 font-semibold">
                {item.treatment_interest}
              </span>
            )}
            {item.preferred_date && (
              <span className="rounded-full bg-surface px-3 py-1">
                Date: {item.preferred_date}
              </span>
            )}
            {item.preferred_time && (
              <span className="rounded-full bg-surface px-3 py-1">
                Window: {item.preferred_time}
              </span>
            )}
          </div>

          {item.message && (
            <p className="mt-4 rounded-2xl bg-surface p-4 text-sm leading-relaxed text-navy-700">
              {item.message}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {item.status !== 'contacted' && (
              <Button variant="secondary" size="sm" onClick={() => void changeStatus(item.id, 'contacted')}>
                <Check className="h-3.5 w-3.5" /> Mark Contacted
              </Button>
            )}
            {item.status !== 'archived' && (
              <Button variant="outline" size="sm" onClick={() => void changeStatus(item.id, 'archived')}>
                <Archive className="h-3.5 w-3.5" /> Archive
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={() => void remove(item.id)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

export function AdminSettingsPanel() {
  const {
    backendMode,
    admin,
    user,
    updateEmail,
    updateUsername,
    updatePassword,
    updateLocalCredentials,
    signOut,
  } = useAuth();
  const { notify } = useToast();

  // Supabase cloud email/username/password state
  const [newEmail, setNewEmail] = useState(user?.email ?? '');
  const [emailSaving, setEmailSaving] = useState(false);
  const [cloudUsername, setCloudUsername] = useState(admin?.username ?? '');
  const [usernameSaving, setUsernameSaving] = useState(false);

  // Shared password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(admin?.email ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleLocalCredentialsSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      notify({ tone: 'error', title: 'Enter your current password to save changes.' });
      return;
    }

    if (newPassword) {
      const parsed = passwordChangeSchema.safeParse({ newPassword, confirmPassword });
      if (!parsed.success) {
        notify({
          tone: 'error',
          title: 'Check your new password',
          description: parsed.error.issues[0]?.message,
        });
        return;
      }
    }

    if (!newUsername.trim() && !newPassword) {
      notify({ tone: 'info', title: 'Enter a new username or new password to update.' });
      return;
    }

    setSaving(true);
    const result = await updateLocalCredentials({
      currentPassword,
      newUsername: newUsername.trim() || undefined,
      newPassword: newPassword || undefined,
    });
    setSaving(false);

    if (!result.ok) {
      notify({ tone: 'error', title: 'Update failed', description: result.error });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    notify({
      tone: 'success',
      title: 'Login credentials updated',
      description: 'Use your new username and password next time you sign in.',
    });
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setEmailSaving(true);
    const result = await updateEmail(newEmail.trim());
    setEmailSaving(false);
    if (!result.ok) {
      notify({ tone: 'error', title: 'Email update failed', description: result.error });
    } else {
      notify({ tone: 'success', title: 'Verification sent', description: result.message });
    }
  }

  async function handleUsernameSubmit(e: FormEvent) {
    e.preventDefault();
    setUsernameSaving(true);
    const result = await updateUsername(cloudUsername);
    setUsernameSaving(false);
    if (!result.ok) {
      notify({ tone: 'error', title: 'Username update failed', description: result.error });
    } else {
      notify({
        tone: 'success',
        title: 'Username updated',
        description: `You can now sign in with "${cloudUsername.trim().toLowerCase()}" or your email.`,
      });
    }
  }

  async function handleSupabasePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = passwordChangeSchema.safeParse({ newPassword, confirmPassword });
    if (!parsed.success) {
      notify({
        tone: 'error',
        title: 'Weak or mismatched password',
        description: parsed.error.issues[0]?.message,
      });
      return;
    }

    setSaving(true);
    const result = await updatePassword(parsed.data.newPassword);
    setSaving(false);
    if (!result.ok) {
      notify({ tone: 'error', title: 'Password change failed', description: result.error });
    } else {
      setNewPassword('');
      setConfirmPassword('');
      notify({ tone: 'success', title: 'Password updated securely' });
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {backendMode === 'local' ? (
        <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
            <UserCog className="h-4 w-4" /> Change Username &amp; Password
          </div>
          <p className="mt-2 text-xs text-navy-500">
            Credentials can only be changed while signed in and require your current password.
            Your password is stored as a salted <strong>scrypt</strong> hash on the local server
            (never in plain text or frontend code).
          </p>

          <form onSubmit={handleLocalCredentialsSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Current Password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              label="New Username"
              type="text"
              required
              autoComplete="username"
              placeholder="e.g. drsharma"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
            />
            <Input
              label="New Password (leave blank to keep current)"
              type="password"
              autoComplete="new-password"
              placeholder="6+ characters (10+ recommended)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="pt-1 sm:col-span-2">
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving ? 'Saving Credentials…' : 'Update Username & Password'}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              <Mail className="h-4 w-4" /> Login Email &amp; Username
            </div>
            <p className="mt-2 text-xs text-navy-500">
              Signed in as <strong>{admin?.display_name}</strong> ({admin?.role}). Sign in with
              either your email or your username.
            </p>
            <form onSubmit={handleUsernameSubmit} className="mt-5 space-y-3 border-b border-navy-100 pb-5">
              <Input
                label="Username"
                type="text"
                placeholder="e.g. doctor"
                value={cloudUsername}
                onChange={(e) => setCloudUsername(e.target.value)}
                hint="Lowercase letters, numbers, dots, underscores, or hyphens."
              />
              <Button type="submit" variant="secondary" size="sm" disabled={usernameSaving}>
                {usernameSaving ? 'Saving…' : 'Save Username'}
              </Button>
            </form>
            <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
              <Input
                label="Login Email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <Button type="submit" variant="primary" size="sm" disabled={emailSaving}>
                {emailSaving ? 'Sending confirmation…' : 'Update Email'}
              </Button>
            </form>
          </div>

          <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              <Lock className="h-4 w-4" /> Change Password
            </div>
            <p className="mt-2 text-xs text-navy-500">
              Passwords are hashed server-side by Supabase Auth (never stored in plain text or frontend code).
            </p>
            <form onSubmit={handleSupabasePasswordSubmit} className="mt-5 space-y-4">
              <Input
                label="New Password"
                type="password"
                required
                autoComplete="new-password"
                placeholder="Minimum 6 characters (10+ recommended)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving ? 'Updating…' : 'Update Password'}
              </Button>
            </form>
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-navy-100 bg-white p-6 shadow-soft lg:col-span-2">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-medium text-navy-950">Session Security</h3>
            <p className="text-xs text-navy-600">
              Always sign out when accessing the Admin Dashboard from a shared clinic computer.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => void signOut()}>
          <LogOut className="h-4 w-4" />
          Secure Sign Out
        </Button>
      </div>
    </div>
  );
}
