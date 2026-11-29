import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Inbox,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ENQUIRY_STATUSES,
  REQUIREMENT_OPTIONS,
  type AdminNotification,
  type EnquiryRecord,
  type EnquiryStatus,
  type StaffAccount,
  type StaffRole,
} from '../types/enquiry.ts';
import { exportEnquiriesToExcel, exportEnquiriesToPdf } from '../utils/export.ts';

interface AdminDashboardProps {
  onBackToPublic: () => void;
}

interface AuthStatus {
  hasStaffAccounts: boolean;
  staffStorage?: 'supabase' | 'local';
}

const STATUS_TEXT_STYLES: Record<EnquiryStatus, string> = {
  New: 'text-orange-700 bg-orange-50 border-orange-200',
  Contacted: 'text-sky-700 bg-sky-50 border-sky-200',
  'Quotation Sent': 'text-indigo-700 bg-indigo-50 border-indigo-200',
  Confirmed: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  Completed: 'text-slate-700 bg-slate-100 border-slate-300',
  Cancelled: 'text-red-700 bg-red-50 border-red-200',
};

function formatCapacity(record: EnquiryRecord): string {
  if (record.capacity === 'Other' && record.customCapacity) {
    return `${record.customCapacity} (Other)`;
  }
  return record.capacity;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function AuthenticatedPhoto({
  filename,
  alt,
  token,
}: {
  filename: string;
  alt: string;
  token: string;
}) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    fetch(`/api/admin/uploads/${encodeURIComponent(filename)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load image');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [filename, token]);

  if (failed) {
    return (
      <div className="w-full h-32 bg-slate-100 border border-slate-200 rounded-md flex items-center justify-center text-xs text-slate-500">
        Image unavailable
      </div>
    );
  }
  if (!objectUrl) {
    return (
      <div className="w-full h-32 bg-slate-100 border border-slate-200 rounded-md flex items-center justify-center">
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
      </div>
    );
  }
  return (
    <a href={objectUrl} target="_blank" rel="noopener noreferrer" className="block">
      <img
        src={objectUrl}
        alt={alt}
        className="w-full h-32 object-cover rounded-md border border-slate-200 hover:opacity-90 transition-opacity"
      />
    </a>
  );
}

export function AdminDashboard({ onBackToPublic }: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<StaffAccount | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [usernameInput, setUsernameInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'enquiries' | 'notifications' | 'staff'>('enquiries');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  // Staff Accounts State (Admin role)
  const [staffList, setStaffList] = useState<StaffAccount[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState('');
  const [staffNotice, setStaffNotice] = useState('');
  const [newStaffFullName, setNewStaffFullName] = useState('');
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('staff');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [resetPasswordTargetId, setResetPasswordTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');

  // Self Password Change State
  const [currentPwdInput, setCurrentPwdInput] = useState('');
  const [nextPwdInput, setNextPwdInput] = useState('');
  const [pwdChangeMsg, setPwdChangeMsg] = useState('');
  const [pwdChangeErr, setPwdChangeErr] = useState('');
  const [changingOwnPwd, setChangingOwnPwd] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [requirementFilter, setRequirementFilter] = useState<'All' | string>('All');

  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json()) as AuthStatus;
      setAuthStatus(data);
    } catch {
      setAuthError('Unable to reach authentication service.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const fetchDashboardData = useCallback(async (authToken: string) => {
    setDataLoading(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setCurrentUser(null);
        setAuthError('Your staff session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Failed to load enquiries');
      const data = (await res.json()) as {
        enquiries: EnquiryRecord[];
        notifications: AdminNotification[];
        unreadCount: number;
      };
      setEnquiries(data.enquiries);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  const fetchStaffList = useCallback(async (authToken: string) => {
    setStaffLoading(true);
    setStaffError('');
    try {
      const res = await fetch('/api/admin/staff', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setCurrentUser(null);
        return;
      }
      if (!res.ok) throw new Error('Unable to load staff accounts.');
      const data = (await res.json()) as { staff: StaffAccount[] };
      setStaffList(data.staff);
    } catch (err) {
      setStaffError(err instanceof Error ? err.message : 'Failed to load staff list.');
    } finally {
      setStaffLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchDashboardData(token);
      if (currentUser?.role === 'admin') {
        fetchStaffList(token);
      }
    }
  }, [token, currentUser?.role, fetchDashboardData, fetchStaffList]);

  const handleClaimAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const cleanUsername = usernameInput.trim().toLowerCase();
    const cleanFullName = fullNameInput.trim();

    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(cleanUsername)) {
      setAuthError(
        'Username must be 3-32 characters using letters, numbers, dot, underscore, or hyphen.'
      );
      return;
    }
    if (cleanFullName.length < 2) {
      setAuthError('Full name is required.');
      return;
    }
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          fullName: cleanFullName,
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as { token?: string; user?: StaffAccount; error?: string };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Failed to create staff administrator account.');
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus({ hasStaffAccounts: true });
      setCurrentUser(data.user);
      setToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Account setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const cleanUsername = usernameInput.trim().toLowerCase();
    if (!cleanUsername || !passwordInput) {
      setAuthError('Please enter both staff username and password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUsername, password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; user?: StaffAccount; error?: string };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Invalid staff username or password.');
      }
      setPasswordInput('');
      setCurrentUser(data.user);
      setToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCreateStaff = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setStaffError('');
    setStaffNotice('');
    setCreatingStaff(true);
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: newStaffFullName.trim(),
          username: newStaffUsername.trim().toLowerCase(),
          role: newStaffRole,
          password: newStaffPassword,
        }),
      });
      const data = (await res.json()) as { staff?: StaffAccount; error?: string };
      if (!res.ok || !data.staff) {
        throw new Error(data.error || 'Failed to create staff account.');
      }
      setStaffList((prev) => [...prev, data.staff!]);
      setStaffNotice(`Created staff login "@${data.staff.username}" (${data.staff.fullName}).`);
      setNewStaffFullName('');
      setNewStaffUsername('');
      setNewStaffRole('staff');
      setNewStaffPassword('');
    } catch (err) {
      setStaffError(err instanceof Error ? err.message : 'Unable to create staff account.');
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleToggleStaffActive = async (member: StaffAccount) => {
    if (!token) return;
    setStaffError('');
    setStaffNotice('');
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !member.active }),
    });
    const data = (await res.json()) as { staff?: StaffAccount; error?: string };
    if (!res.ok || !data.staff) {
      setStaffError(data.error || 'Unable to update staff status.');
      return;
    }
    setStaffList((prev) => prev.map((s) => (s.id === member.id ? data.staff! : s)));
    setStaffNotice(
      `Account "@${data.staff.username}" is now ${data.staff.active ? 'active' : 'disabled'}.`
    );
  };

  const handleResetStaffPassword = async (id: string) => {
    if (!token) return;
    setStaffError('');
    setStaffNotice('');
    if (resetPasswordValue.length < 8) {
      setStaffError('New password must be at least 8 characters.');
      return;
    }
    const res = await fetch(`/api/admin/staff/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password: resetPasswordValue }),
    });
    const data = (await res.json()) as { staff?: StaffAccount; error?: string };
    if (!res.ok || !data.staff) {
      setStaffError(data.error || 'Unable to reset password.');
      return;
    }
    setResetPasswordTargetId(null);
    setResetPasswordValue('');
    setStaffNotice(`Password updated for "@${data.staff.username}".`);
  };

  const handleDeleteStaff = async (member: StaffAccount) => {
    if (!token) return;
    setStaffError('');
    setStaffNotice('');
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json()) as { success?: boolean; error?: string };
    if (!res.ok) {
      setStaffError(data.error || 'Unable to remove staff account.');
      return;
    }
    setStaffList((prev) => prev.filter((s) => s.id !== member.id));
    setStaffNotice(`Removed staff account "@${member.username}".`);
  };

  const handleChangeOwnPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setPwdChangeErr('');
    setPwdChangeMsg('');
    if (nextPwdInput.length < 8) {
      setPwdChangeErr('New password must be at least 8 characters.');
      return;
    }
    setChangingOwnPwd(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPwdInput,
          newPassword: nextPwdInput,
        }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to update password.');
      }
      setCurrentPwdInput('');
      setNextPwdInput('');
      setPwdChangeMsg('Your password has been updated.');
    } catch (err) {
      setPwdChangeErr(err instanceof Error ? err.message : 'Password update failed.');
    } finally {
      setChangingOwnPwd(false);
    }
  };

  const handleStatusUpdate = async (id: string, nextStatus: EnquiryStatus) => {
    if (!token) return;
    setSavingUpdate(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { enquiry?: EnquiryRecord };
      if (res.ok && data.enquiry) {
        const updated = data.enquiry;
        setEnquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry(updated);
        }
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!token || !selectedEnquiry) return;
    setSavingUpdate(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selectedEnquiry.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ adminNotes: notesDraft }),
      });
      const data = (await res.json()) as { enquiry?: EnquiryRecord };
      if (res.ok && data.enquiry) {
        const updated = data.enquiry;
        setEnquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setSelectedEnquiry(updated);
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!token) return;
    setSavingUpdate(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setEnquiries((prev) => prev.filter((item) => item.id !== id));
        setNotifications((prev) => prev.filter((n) => n.enquiryId !== id));
        setSelectedEnquiry(null);
        setConfirmDeleteId(null);
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/notifications/read-all', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    }
  };

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (requirementFilter !== 'All' && item.requirement !== requirementFilter) return false;
      if (!q) return true;
      const haystack = [
        item.enquiryNumber,
        item.customer.companyName,
        item.customer.contactPerson,
        item.customer.mobileNumber,
        item.customer.whatsappNumber,
        item.customer.email,
        item.customer.city,
        item.customer.siteLocation,
        item.requirement,
        item.capacity,
        item.customCapacity || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [enquiries, searchQuery, statusFilter, requirementFilter]);

  const kpis = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'New').length;
    const activeCount = enquiries.filter(
      (e) => e.status === 'Quotation Sent' || e.status === 'Confirmed'
    ).length;
    const completedCount = enquiries.filter((e) => e.status === 'Completed').length;
    return { total, newCount, activeCount, completedCount };
  }, [enquiries]);

  // Auth Gate Screen
  if (!token) {
    const needsFirstRunSetup = authStatus && !authStatus.hasStaffAccounts;
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-100 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-md bg-[#0A192F] text-orange-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0A192F]">
                {needsFirstRunSetup ? 'Create Staff Admin Account' : 'Staff Admin Sign In'}
              </h1>
              <p className="text-xs text-slate-500">
                GC POWER SOLUTION &middot; Enquiry Leads Portal
              </p>
            </div>
          </div>

          {authLoading ? (
            <div className="py-10 flex items-center justify-center text-sm text-slate-500 gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Checking staff access...</span>
            </div>
          ) : needsFirstRunSetup ? (
            <form onSubmit={handleClaimAdmin} className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Set up your primary administrator username and password to manage enquiry leads
                and add staff accounts.
              </p>
              <div>
                <label htmlFor="claimFullName" className="block text-sm font-medium text-slate-800 mb-1">
                  Full Name
                </label>
                <input
                  id="claimFullName"
                  type="text"
                  autoComplete="name"
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                />
              </div>
              <div>
                <label htmlFor="claimUsername" className="block text-sm font-medium text-slate-800 mb-1">
                  Staff Username
                </label>
                <input
                  id="claimUsername"
                  type="text"
                  autoComplete="username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="e.g. admin"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                />
              </div>
              <div>
                <label htmlFor="claimPass" className="block text-sm font-medium text-slate-800 mb-1">
                  Password (min 8 characters)
                </label>
                <div className="relative">
                  <input
                    id="claimPass"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter strong password"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label
                  htmlFor="claimPassConfirm"
                  className="block text-sm font-medium text-slate-800 mb-1"
                >
                  Confirm Password
                </label>
                <input
                  id="claimPassConfirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                />
              </div>
              {authError && <p className="text-xs text-red-600">{authError}</p>}
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors cursor-pointer"
              >
                {authSubmitting ? 'Creating Account...' : 'Create Account & Open Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <p className="text-sm text-slate-600">
                Sign in with your staff username and password to manage customer enquiry leads,
                update status, and export reports.
              </p>
              <div>
                <label htmlFor="staffUsername" className="block text-sm font-medium text-slate-800 mb-1">
                  Staff Username
                </label>
                <input
                  id="staffUsername"
                  type="text"
                  autoComplete="username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Enter staff username"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                />
              </div>
              <div>
                <label htmlFor="staffPassword" className="block text-sm font-medium text-slate-800 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="staffPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {authError && <p className="text-xs text-red-600">{authError}</p>}
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              >
                {authSubmitting ? 'Signing In...' : 'Sign In to Leads Panel'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={onBackToPublic}
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-orange-600 font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Enquiry Form</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="no-print w-full lg:w-64 bg-[#0A192F] text-white shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-400">Staff Leads Console</div>
          <div className="mt-1 font-display text-xl font-bold text-white">GC POWER SOLUTION</div>
          {currentUser && (
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs">
              <div className="font-semibold text-white truncate">{currentUser.fullName}</div>
              <div className="text-slate-400 font-mono-tabular mt-0.5">
                @{currentUser.username} &middot;{' '}
                <span className="text-orange-400 capitalize">{currentUser.role}</span>
              </div>
            </div>
          )}

          <nav className="mt-6 space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab('enquiries')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'enquiries'
                  ? 'bg-orange-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Inbox className="w-4 h-4" aria-hidden="true" />
                <span>Enquiry Leads</span>
              </span>
              <span className="font-mono-tabular text-xs opacity-90">{enquiries.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'notifications'
                  ? 'bg-orange-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span>Notifications</span>
              </span>
              {unreadCount > 0 && (
                <span className="font-mono-tabular text-xs px-1.5 py-0.5 rounded bg-white text-[#0A192F] font-semibold">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('staff');
                if (token && currentUser?.role === 'admin') {
                  fetchStaffList(token);
                }
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'staff'
                  ? 'bg-orange-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>
                  {currentUser?.role === 'admin' ? 'Staff Accounts' : 'Account Password'}
                </span>
              </span>
              {currentUser?.role === 'admin' && (
                <span className="font-mono-tabular text-xs opacity-90">{staffList.length}</span>
              )}
            </button>
          </nav>
        </div>

        <div className="p-5 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={onBackToPublic}
            className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Public Enquiry Form</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setToken(null);
              setCurrentUser(null);
              setSelectedEnquiry(null);
              setActiveTab('enquiries');
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-slate-300 hover:text-red-300 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        {/* Top Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="text-xs text-slate-500">
              Staff Panel /{' '}
              {activeTab === 'enquiries'
                ? 'Enquiry Leads'
                : activeTab === 'notifications'
                  ? 'Notifications'
                  : 'Staff & Security'}
            </div>
            <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              {activeTab === 'enquiries'
                ? 'Customer Enquiry Leads'
                : activeTab === 'notifications'
                  ? 'Lead Notifications'
                  : currentUser?.role === 'admin'
                    ? 'Staff Accounts & Access'
                    : 'Account Security'}
            </h1>
          </div>

          {activeTab !== 'staff' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => token && fetchDashboardData(token)}
                disabled={dataLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw
                  className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={() => exportEnquiriesToExcel(filteredEnquiries)}
                disabled={filteredEnquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                <span>Export Excel</span>
              </button>

              <button
                type="button"
                onClick={() => exportEnquiriesToPdf(filteredEnquiries)}
                disabled={filteredEnquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export PDF</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                disabled={filteredEnquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#0A192F] hover:bg-slate-800 disabled:opacity-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print List</span>
              </button>
            </div>
          )}
        </div>

        {dataError && (
          <div className="no-print mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
            {dataError}
          </div>
        )}

        {activeTab === 'enquiries' ? (
          <>
            {/* KPI Summary Row */}
            <div className="no-print mt-6 grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="p-4 sm:p-5">
                <div className="text-xs font-medium text-slate-500">Total Enquiries</div>
                <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#0A192F]">
                  {kpis.total}
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-xs font-medium text-slate-500">New / Pending Action</div>
                <div className="mt-1 font-mono-tabular text-2xl font-semibold text-orange-600">
                  {kpis.newCount}
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-xs font-medium text-slate-500">Quotation &amp; Confirmed</div>
                <div className="mt-1 font-mono-tabular text-2xl font-semibold text-emerald-700">
                  {kpis.activeCount}
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-xs font-medium text-slate-500">Completed Jobs</div>
                <div className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-700">
                  {kpis.completedCount}
                </div>
              </div>
            </div>

            {/* Search & Filter Controls */}
            <div className="no-print mt-6 space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search enquiry no, company, contact name, phone, city, or KVA..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                  />
                </div>

                <select
                  aria-label="Filter by requirement"
                  value={requirementFilter}
                  onChange={(e) => setRequirementFilter(e.target.value)}
                  className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                >
                  <option value="All">All Requirements</option>
                  {REQUIREMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit">
                {(['All', ...ENQUIRY_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      statusFilter === status
                        ? 'bg-white text-[#0A192F] shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Enquiries Data Table */}
            <div className="mt-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
              {dataLoading && enquiries.length === 0 ? (
                <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading enquiries...</span>
                </div>
              ) : filteredEnquiries.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold text-slate-900">
                    {enquiries.length === 0
                      ? 'No Enquiries Received Yet'
                      : 'No Matching Enquiries Found'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {enquiries.length === 0
                      ? 'Submitted customer rental, service, and AMC enquiries will appear here.'
                      : 'Try clearing your search query or status filter.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-4 whitespace-nowrap">Enquiry No</th>
                        <th className="py-3 px-4 whitespace-nowrap">Date &amp; Time</th>
                        <th className="py-3 px-4">Customer / Company</th>
                        <th className="py-3 px-4">Contact &amp; Phone</th>
                        <th className="py-3 px-4">Requirement</th>
                        <th className="py-3 px-4 whitespace-nowrap">Capacity</th>
                        <th className="py-3 px-4 whitespace-nowrap">Status</th>
                        <th className="no-print py-3 px-4 text-right whitespace-nowrap">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredEnquiries.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 transition-colors align-top"
                        >
                          <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#0A192F] whitespace-nowrap">
                            {item.enquiryNumber}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 font-mono-tabular whitespace-nowrap">
                            {formatDateTime(item.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900">
                              {item.customer.companyName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {item.customer.siteLocation}, {item.customer.city}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-slate-800">{item.customer.contactPerson}</div>
                            <div className="text-xs font-mono-tabular text-slate-500">
                              {item.customer.mobileNumber}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-800">{item.requirement}</td>
                          <td className="py-3.5 px-4 font-mono-tabular font-medium text-slate-900 whitespace-nowrap">
                            {formatCapacity(item)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              aria-label={`Status for ${item.enquiryNumber}`}
                              value={item.status}
                              disabled={savingUpdate}
                              onChange={(e) =>
                                handleStatusUpdate(item.id, e.target.value as EnquiryStatus)
                              }
                              className={`text-xs font-semibold px-2.5 py-1.5 rounded border cursor-pointer focus:outline-none ${
                                STATUS_TEXT_STYLES[item.status]
                              }`}
                            >
                              {ENQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="no-print py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedEnquiry(item);
                                setNotesDraft(item.adminNotes || '');
                                setConfirmDeleteId(null);
                              }}
                              className="px-3 py-1.5 text-xs font-semibold text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                            >
                              View / Print
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : activeTab === 'notifications' ? (
          /* Notifications Tab */
          <div className="mt-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                Unread Alerts: <span className="font-mono-tabular font-semibold">{unreadCount}</span>
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark All Read</span>
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No notifications recorded yet. New enquiry alerts appear here automatically.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {notifications.map((note) => (
                  <div
                    key={note.id}
                    className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      note.read ? 'bg-white' : 'bg-orange-50/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-[#0A192F]">
                          {note.enquiryNumber}
                        </span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="font-mono-tabular">{formatDateTime(note.createdAt)}</span>
                        {!note.read && (
                          <>
                            <span aria-hidden="true">&middot;</span>
                            <span className="font-semibold text-orange-600">Unread</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-slate-800">{note.message}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const match = enquiries.find((e) => e.id === note.enquiryId);
                        if (match) {
                          setSelectedEnquiry(match);
                          setNotesDraft(match.adminNotes || '');
                          setActiveTab('enquiries');
                        }
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open Enquiry
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Staff Accounts & Own Password Tab */
          <div className="mt-6 space-y-6">
            {currentUser?.role === 'admin' && (
              <>
                {staffError && (
                  <div className="p-3.5 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
                    {staffError}
                  </div>
                )}
                {staffNotice && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-md text-sm text-emerald-800">
                    {staffNotice}
                  </div>
                )}

                {/* Add New Staff User */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
                  <div className="flex items-center gap-2.5 mb-4">
                    <UserPlus className="w-5 h-5 text-orange-600" aria-hidden="true" />
                    <h2 className="font-display text-xl font-bold text-[#0A192F]">
                      Add Staff Login Account
                    </h2>
                  </div>
                  <form onSubmit={handleCreateStaff} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                    <div>
                      <label htmlFor="newStaffName" className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name
                      </label>
                      <input
                        id="newStaffName"
                        type="text"
                        required
                        value={newStaffFullName}
                        onChange={(e) => setNewStaffFullName(e.target.value)}
                        placeholder="e.g. Suresh Babu"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="newStaffUser" className="block text-xs font-semibold text-slate-700 mb-1">
                        Username
                      </label>
                      <input
                        id="newStaffUser"
                        type="text"
                        required
                        value={newStaffUsername}
                        onChange={(e) => setNewStaffUsername(e.target.value)}
                        placeholder="e.g. suresh"
                        className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="newStaffRole" className="block text-xs font-semibold text-slate-700 mb-1">
                        Role
                      </label>
                      <select
                        id="newStaffRole"
                        value={newStaffRole}
                        onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                      >
                        <option value="staff">Staff (Leads Access)</option>
                        <option value="admin">Admin (Full Access)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="newStaffPwd" className="block text-xs font-semibold text-slate-700 mb-1">
                        Initial Password (min 8)
                      </label>
                      <input
                        id="newStaffPwd"
                        type="password"
                        required
                        value={newStaffPassword}
                        onChange={(e) => setNewStaffPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={creatingStaff}
                      className="px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                    >
                      {creatingStaff ? 'Adding...' : 'Create Staff Login'}
                    </button>
                  </form>
                </div>

                {/* Staff Accounts Directory */}
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-orange-600" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold text-[#0A192F]">
                        Registered Staff Accounts
                      </h2>
                    </div>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      {staffList.length} account(s)
                    </span>
                  </div>

                  {staffLoading && staffList.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      Loading staff directory...
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                            <th className="py-3 px-4">Full Name</th>
                            <th className="py-3 px-4">Username</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Last Sign In</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                          {staffList.map((member) => {
                            const isSelf = member.id === currentUser.id;
                            return (
                              <tr key={member.id} className="hover:bg-slate-50/70">
                                <td className="py-3.5 px-4 font-semibold text-slate-900">
                                  {member.fullName}{' '}
                                  {isSelf && (
                                    <span className="text-xs font-normal text-slate-500">(You)</span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 font-mono-tabular text-slate-700">
                                  @{member.username}
                                </td>
                                <td className="py-3.5 px-4 capitalize text-slate-700">
                                  {member.role}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`inline-block text-xs font-semibold px-2 py-0.5 rounded border ${
                                      member.active
                                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                        : 'text-slate-600 bg-slate-100 border-slate-300'
                                    }`}
                                  >
                                    {member.active ? 'Active' : 'Disabled'}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-xs font-mono-tabular text-slate-500">
                                  {member.lastLoginAt ? formatDateTime(member.lastLoginAt) : 'Never'}
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                                  {resetPasswordTargetId === member.id ? (
                                    <span className="inline-flex items-center gap-1.5">
                                      <input
                                        type="password"
                                        value={resetPasswordValue}
                                        onChange={(e) => setResetPasswordValue(e.target.value)}
                                        placeholder="New password"
                                        className="w-32 px-2 py-1 text-xs border border-slate-300 rounded"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleResetStaffPassword(member.id)}
                                        className="px-2.5 py-1 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded cursor-pointer"
                                      >
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setResetPasswordTargetId(null);
                                          setResetPasswordValue('');
                                        }}
                                        className="px-2 py-1 text-xs text-slate-600 bg-slate-100 rounded cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </span>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setResetPasswordTargetId(member.id);
                                          setResetPasswordValue('');
                                        }}
                                        className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                                      >
                                        Reset Password
                                      </button>
                                      {!isSelf && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleToggleStaffActive(member)}
                                            className="px-2.5 py-1 text-xs font-medium text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                                          >
                                            {member.active ? 'Disable' : 'Enable'}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteStaff(member)}
                                            className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                                          >
                                            Remove
                                          </button>
                                        </>
                                      )}
                                    </>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Self Password Update */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 max-w-xl">
              <div className="flex items-center gap-2 mb-4">
                <KeyRound className="w-4 h-4 text-orange-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#0A192F]">
                  Change My Password
                </h2>
              </div>
              <form onSubmit={handleChangeOwnPassword} className="space-y-4">
                <div>
                  <label htmlFor="currOwnPwd" className="block text-xs font-semibold text-slate-700 mb-1">
                    Current Password
                  </label>
                  <input
                    id="currOwnPwd"
                    type="password"
                    required
                    value={currentPwdInput}
                    onChange={(e) => setCurrentPwdInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                  />
                </div>
                <div>
                  <label htmlFor="nextOwnPwd" className="block text-xs font-semibold text-slate-700 mb-1">
                    New Password (min 8 characters)
                  </label>
                  <input
                    id="nextOwnPwd"
                    type="password"
                    required
                    value={nextPwdInput}
                    onChange={(e) => setNextPwdInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                  />
                </div>
                {pwdChangeErr && <p className="text-xs text-red-600">{pwdChangeErr}</p>}
                {pwdChangeMsg && <p className="text-xs text-emerald-700">{pwdChangeMsg}</p>}
                <button
                  type="submit"
                  disabled={changingOwnPwd}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md cursor-pointer"
                >
                  {changingOwnPwd ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Enquiry Inspection & Print Modal */}
      {selectedEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enquiry ${selectedEnquiry.enquiryNumber}`}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="no-print sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">Enquiry Detail Sheet</div>
                <h2 className="font-mono-tabular text-xl font-bold text-[#0A192F]">
                  {selectedEnquiry.enquiryNumber}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Enquiry Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  aria-label="Close detail view"
                  className="p-2 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Printable Header */}
              <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-display text-2xl font-bold text-[#0A192F]">
                    GC POWER SOLUTION
                  </div>
                  <div className="text-xs text-slate-600">
                    Diesel Generator Rental | Service | Repair | AMC | Call: 08310787170
                  </div>
                </div>
                <div className="text-sm sm:text-right">
                  <div className="font-mono-tabular font-semibold text-slate-900">
                    {selectedEnquiry.enquiryNumber}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular">
                    {formatDateTime(selectedEnquiry.createdAt)}
                  </div>
                </div>
              </div>

              {/* Customer Details */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Customer &amp; Site Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <div>
                    <dt className="text-xs text-slate-500">Customer / Company Name</dt>
                    <dd className="font-semibold text-slate-900">
                      {selectedEnquiry.customer.companyName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Contact Person</dt>
                    <dd className="font-semibold text-slate-900">
                      {selectedEnquiry.customer.contactPerson}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Mobile Number</dt>
                    <dd className="font-mono-tabular text-slate-900">
                      {selectedEnquiry.customer.mobileNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">WhatsApp Number</dt>
                    <dd className="font-mono-tabular text-slate-900">
                      {selectedEnquiry.customer.whatsappNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Email ID</dt>
                    <dd className="text-slate-900">{selectedEnquiry.customer.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">City &amp; PIN Code</dt>
                    <dd className="text-slate-900">
                      {selectedEnquiry.customer.city} - {selectedEnquiry.customer.pinCode}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Complete Address</dt>
                    <dd className="text-slate-900">{selectedEnquiry.customer.address}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Site Location</dt>
                    <dd className="text-slate-900">{selectedEnquiry.customer.siteLocation}</dd>
                  </div>
                </dl>
              </div>

              {/* Requirement & Capacity */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Requirement &amp; Technical Specifications
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <div>
                    <dt className="text-xs text-slate-500">Requirement Type</dt>
                    <dd className="font-semibold text-[#0A192F]">{selectedEnquiry.requirement}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Generator Capacity</dt>
                    <dd className="font-mono-tabular font-semibold text-[#0A192F]">
                      {formatCapacity(selectedEnquiry)}
                    </dd>
                  </div>

                  {selectedEnquiry.rentalDetails && (
                    <>
                      <div>
                        <dt className="text-xs text-slate-500">Rental Start Date</dt>
                        <dd className="font-mono-tabular text-slate-900">
                          {selectedEnquiry.rentalDetails.startDate || '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Rental Duration</dt>
                        <dd className="text-slate-900">{selectedEnquiry.rentalDetails.duration}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Operating Hours / Day</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.rentalDetails.operatingHoursPerDay || '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Enclosure / Operator / Fuel</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.rentalDetails.enclosureType} &middot;{' '}
                          {selectedEnquiry.rentalDetails.operatorOption} &middot;{' '}
                          {selectedEnquiry.rentalDetails.fuelOption}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Installation / Transport</dt>
                        <dd className="text-slate-900">
                          Install: {selectedEnquiry.rentalDetails.installationRequired} | Transport:{' '}
                          {selectedEnquiry.rentalDetails.transportationRequired}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Rental Site Location</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.rentalDetails.siteLocation}
                        </dd>
                      </div>
                      {selectedEnquiry.rentalDetails.additionalRequirements && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slate-500">Additional Requirements</dt>
                          <dd className="text-slate-900 whitespace-pre-wrap">
                            {selectedEnquiry.rentalDetails.additionalRequirements}
                          </dd>
                        </div>
                      )}
                    </>
                  )}

                  {selectedEnquiry.serviceDetails && (
                    <>
                      <div>
                        <dt className="text-xs text-slate-500">Make &amp; Model</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.serviceDetails.generatorMake}{' '}
                          {selectedEnquiry.serviceDetails.generatorModel}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Serial No &amp; Running Hours</dt>
                        <dd className="font-mono-tabular text-slate-900">
                          {selectedEnquiry.serviceDetails.serialNumber || '-'} /{' '}
                          {selectedEnquiry.serviceDetails.runningHours || '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Service Type &amp; Priority</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.serviceDetails.serviceType} (
                          {selectedEnquiry.serviceDetails.urgency})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Preferred Service Date</dt>
                        <dd className="font-mono-tabular text-slate-900">
                          {selectedEnquiry.serviceDetails.preferredServiceDate || '-'}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slate-500">Selected Problem Areas</dt>
                        <dd className="text-slate-900">
                          {Object.entries(selectedEnquiry.serviceDetails.problems)
                            .filter(([, checked]) => checked)
                            .map(([k]) =>
                              k
                                .replace(/([A-Z])/g, ' $1')
                                .replace(/^./, (s) => s.toUpperCase())
                            )
                            .join(', ') || 'None specified'}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slate-500">Problem Description</dt>
                        <dd className="text-slate-900 whitespace-pre-wrap">
                          {selectedEnquiry.serviceDetails.problemDescription}
                        </dd>
                      </div>
                      {selectedEnquiry.serviceDetails.photos.length > 0 && (
                        <div className="no-print sm:col-span-2 pt-2">
                          <dt className="text-xs text-slate-500 mb-2">Uploaded Generator Photos</dt>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {selectedEnquiry.serviceDetails.photos.map((p) => (
                              <AuthenticatedPhoto
                                key={p.id}
                                filename={p.filename}
                                alt={p.originalName}
                                token={token}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {selectedEnquiry.amcDetails && (
                    <>
                      <div>
                        <dt className="text-xs text-slate-500">Number of DG Sets &amp; Make</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.amcDetails.numberOfSets} Set(s) &middot;{' '}
                          {selectedEnquiry.amcDetails.generatorMake}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">AMC Duration &amp; Frequency</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.amcDetails.amcDuration} (
                          {selectedEnquiry.amcDetails.serviceFrequency})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Current Condition</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.amcDetails.currentCondition}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">AMC Site Location</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.amcDetails.siteLocation}
                        </dd>
                      </div>
                      {selectedEnquiry.amcDetails.additionalRequirements && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slate-500">Additional Requirements</dt>
                          <dd className="text-slate-900 whitespace-pre-wrap">
                            {selectedEnquiry.amcDetails.additionalRequirements}
                          </dd>
                        </div>
                      )}
                    </>
                  )}

                  {selectedEnquiry.generalDetails && (
                    <>
                      <div>
                        <dt className="text-xs text-slate-500">Preferred Date</dt>
                        <dd className="font-mono-tabular text-slate-900">
                          {selectedEnquiry.generalDetails.preferredDate || '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Project Site</dt>
                        <dd className="text-slate-900">
                          {selectedEnquiry.generalDetails.siteLocation}
                        </dd>
                      </div>
                      {selectedEnquiry.generalDetails.additionalRequirements && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slate-500">Scope &amp; Notes</dt>
                          <dd className="text-slate-900 whitespace-pre-wrap">
                            {selectedEnquiry.generalDetails.additionalRequirements}
                          </dd>
                        </div>
                      )}
                    </>
                  )}
                </dl>
              </div>

              {/* Admin Status & Internal Notes */}
              <div className="no-print border-t border-slate-200 pt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label
                      htmlFor="modalStatus"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Enquiry Status
                    </label>
                    <select
                      id="modalStatus"
                      value={selectedEnquiry.status}
                      disabled={savingUpdate}
                      onChange={(e) =>
                        handleStatusUpdate(selectedEnquiry.id, e.target.value as EnquiryStatus)
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    >
                      {ENQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${selectedEnquiry.customer.mobileNumber}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md"
                    >
                      <Phone className="w-3.5 h-3.5 text-orange-400" />
                      <span>Call Customer</span>
                    </a>
                    <a
                      href={`https://wa.me/91${selectedEnquiry.customer.whatsappNumber.replace(
                        /\D/g,
                        ''
                      ).slice(-10)}?text=${encodeURIComponent(
                        `Hello ${selectedEnquiry.customer.contactPerson}, regarding your enquiry ${selectedEnquiry.enquiryNumber} with GC POWER SOLUTION (${selectedEnquiry.requirement} - ${formatCapacity(selectedEnquiry)}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Reply</span>
                    </a>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="adminNotesInput"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Internal Quotation / Dispatch Notes
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <textarea
                      id="adminNotesInput"
                      rows={2}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Log quotation amount, assigned technician, or follow-up schedule..."
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                    />
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      disabled={savingUpdate}
                      className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md cursor-pointer self-start"
                    >
                      Save Notes
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  {confirmDeleteId === selectedEnquiry.id ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-red-700 font-medium">Permanently delete this record?</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                        className="px-2.5 py-1 bg-red-600 text-white rounded font-semibold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedEnquiry.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Enquiry</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
