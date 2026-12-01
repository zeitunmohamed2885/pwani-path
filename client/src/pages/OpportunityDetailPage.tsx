import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '../components/Button';
import { ErrorState } from '../components/ErrorState';
import { Input } from '../components/Input';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { OpportunityTypeBadge, VerificationBadge } from '../components/StatusBadge';
import { Textarea } from '../components/Textarea';
import { ToastBanner } from '../components/ToastBanner';
import { useAuth } from '../features/auth/AuthContext';
import { applicationService } from '../services/applicationService';
import { opportunityService } from '../services/opportunityService';
import type { Opportunity } from '../types';
import { formatDate, getDaysUntilDeadline } from '../utils/formatters';

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated, refreshUnreadCount } = useAuth();
  const navigate = useNavigate();

  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [formErrors, setFormErrors] = useState<{ coverNote?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const opp = await opportunityService.getOpportunityById(id);
      setOpportunity(opp);

      if (isAuthenticated && user?.role === 'YOUTH') {
        const [savedList, myApps] = await Promise.all([
          opportunityService.getSavedOpportunities(),
          applicationService.getMyApplications(),
        ]);
        setIsSaved(savedList.some((s) => s.opportunityId === id));
        setHasApplied(
          myApps.some((a) => a.opportunityId === id && a.status !== 'WITHDRAWN')
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load opportunity details.'
      );
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated, user?.role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggleSave = async () => {
    if (!opportunity) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/opportunities/${opportunity.id}` } });
      return;
    }

    try {
      if (isSaved) {
        await opportunityService.removeSavedOpportunity(opportunity.id);
        setIsSaved(false);
        setToast({ type: 'success', message: 'Removed from saved opportunities.' });
      } else {
        await opportunityService.saveOpportunity(opportunity.id);
        setIsSaved(true);
        setToast({ type: 'success', message: 'Saved to your opportunities list.' });
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not update saved status.',
      });
    }
  };

  const handleOpenApply = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/opportunities/${id}` } });
      return;
    }
    setApplyModalOpen(true);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opportunity) return;

    if (!coverNote.trim() || coverNote.trim().length < 20) {
      setFormErrors({
        coverNote: 'Please write at least 20 characters explaining your interest and fit.',
      });
      return;
    }
    setFormErrors({});
    setSubmitting(true);

    try {
      await applicationService.submitApplication({
        opportunityId: opportunity.id,
        coverNote: coverNote.trim(),
        resumeUrl: resumeUrl.trim() || undefined,
      });
      setHasApplied(true);
      setApplyModalOpen(false);
      setCoverNote('');
      setResumeUrl('');
      await refreshUnreadCount();
      setToast({
        type: 'success',
        message: 'Application submitted successfully! You can track its status under Applications.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to submit application.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <LoadingState message="Loading opportunity details..." />
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorState
          message={error || 'Opportunity not found.'}
          onRetry={loadData}
        />
      </div>
    );
  }

  const isVerified =
    opportunity.organizationVerified && opportunity.status === 'VERIFIED';
  const daysLeft = getDaysUntilDeadline(opportunity.deadline);
  const isExpired = daysLeft <= 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Link
        to="/opportunities"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Opportunities
      </Link>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {/* Verification notice banner */}
      {!isVerified ? (
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Unverified / Pending Review Listing</p>
            <p className="mt-0.5 text-amber-800">
              This opportunity is currently{' '}
              <span className="font-semibold">
                {opportunity.status.replace(/_/g, ' ')}
              </span>{' '}
              and has not yet been verified by PwaniPath administrators. Exercise
              caution and never pay any fee to apply.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
          <ShieldCheck
            className="h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold">Verified Opportunity:</span> Reviewed and
            approved by PwaniPath Kilifi County administrators.
          </p>
        </div>
      )}

      <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <OpportunityTypeBadge type={opportunity.type} />
              <VerificationBadge verified={isVerified} status={opportunity.status} />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {opportunity.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <Building2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {opportunity.organizationName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {opportunity.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Deadline: {formatDate(opportunity.deadline)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {(!isAuthenticated || user?.role === 'YOUTH') && (
              <>
                <Button
                  variant="outline"
                  onClick={handleToggleSave}
                  leftIcon={
                    <Bookmark
                      className={`h-4 w-4 ${isSaved ? 'fill-teal-700 text-teal-700' : ''}`}
                      aria-hidden="true"
                    />
                  }
                >
                  {isSaved ? 'Saved' : 'Save'}
                </Button>

                {hasApplied ? (
                  <Link to="/applications">
                    <Button
                      variant="outline"
                      leftIcon={<CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                    >
                      Applied (View Status)
                    </Button>
                  </Link>
                ) : opportunity.applicationMethod === 'EXTERNAL_LINK' &&
                  opportunity.externalApplicationUrl ? (
                  <a
                    href={opportunity.externalApplicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="primary"
                      disabled={isExpired}
                      rightIcon={<ExternalLink className="h-4 w-4" aria-hidden="true" />}
                    >
                      Apply Externally
                    </Button>
                  </a>
                ) : (
                  <Button
                    variant="primary"
                    disabled={isExpired}
                    onClick={handleOpenApply}
                  >
                    {isExpired ? 'Applications Closed' : 'Apply Now'}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-200/80 sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Compensation / Support</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {opportunity.stipendOrSalary || 'Not specified'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Application Method</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {opportunity.applicationMethod === 'PLATFORM'
                ? 'PwaniPath Direct'
                : opportunity.applicationMethod === 'EMAIL'
                ? 'Email Submission'
                : 'External Website'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Open Slots</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {opportunity.slotsAvailable ?? 'Multiple'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Applicants</p>
            <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-900">
              <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {opportunity.applicantsCount}
            </p>
          </div>
        </div>

        {/* Description */}
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">About this Opportunity</h2>
          <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
            {opportunity.description}
          </p>
        </section>

        {/* Requirements */}
        {opportunity.requirements.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Requirements</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              {opportunity.requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Required Skills */}
        {opportunity.requiredSkills.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {opportunity.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 border border-teal-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Benefits */}
        {opportunity.benefits && opportunity.benefits.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">What You Gain</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              {opportunity.benefits.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
          </section>
        )}

        {opportunity.applicationMethod === 'EMAIL' && opportunity.applicationEmail && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 flex items-center gap-2">
            <Mail className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              You may also send inquiries to{' '}
              <a
                href={`mailto:${opportunity.applicationEmail}`}
                className="font-semibold text-teal-700 underline"
              >
                {opportunity.applicationEmail}
              </a>
            </span>
          </div>
        )}
      </article>

      {/* Application Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply: ${opportunity.title}`}
      >
        <form onSubmit={handleApplySubmit} noValidate className="space-y-4">
          <p className="text-sm text-slate-600">
            Submitting to <span className="font-semibold">{opportunity.organizationName}</span>.
            Your PwaniPath profile details will be shared with the reviewer.
          </p>

          <Textarea
            label="Cover Note / Statement of Interest"
            required
            rows={5}
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            error={formErrors.coverNote}
            placeholder="Briefly share your relevant skills, motivation, and availability in Kilifi County..."
          />

          <Input
            label="CV / Portfolio Link (Optional)"
            type="url"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            placeholder="https://drive.google.com/... or LinkedIn URL"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setApplyModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
