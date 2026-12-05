
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, Globe, MapPin } from 'lucide-react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LoadingState } from '../../components/LoadingState';
import { Modal } from '../../components/Modal';
import { Select } from '../../components/Select';
import { Textarea } from '../../components/Textarea';
import { ToastBanner } from '../../components/ToastBanner';
import { useAuth } from '../../features/auth/useAuth';
import { mentorshipService } from '../../services/mentorshipService';
import type { Mentor } from '../../types';

export function MentorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [goal, setGoal] = useState('');
  const [focusArea, setFocusArea] = useState('');
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchMentor = useCallback(() => {
    if (!id) {
      return Promise.reject(new Error('Mentor not found.'));
    }

    return mentorshipService.getMentorById(id);
  }, [id]);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchMentor();
      setMentor(data);
      setFocusArea(data.expertise[0] || 'Career Strategy');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load mentor profile.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchMentor]);

  useEffect(() => {
    let active = true;

    fetchMentor()
      .then((data) => {
        if (active) {
          setMentor(data);
          setFocusArea(data.expertise[0] || 'Career Strategy');
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load mentor profile.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchMentor]);

  const handleOpenRequest = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/mentors/${id}` } });
      return;
    }

    setModalOpen(true);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentor) return;

    const errs: Record<string, string> = {};

    if (!goal.trim()) {
      errs.goal = 'Please state your mentorship goal.';
    }

    if (!message.trim() || message.trim().length < 20) {
      errs.message =
        'Please write a short introduction (at least 20 characters).';
    }

    setFormErrors(errs);

    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);

    try {
      await mentorshipService.requestMentorship({
        mentorId: mentor.id,
        goal: goal.trim(),
        preferredFocusArea: focusArea,
        message: message.trim(),
      });

      setModalOpen(false);
      setGoal('');
      setMessage('');
      setToast({
        type: 'success',
        message: 'Mentorship request sent! Track its status in Mentorship.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to send mentorship request.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading mentor profile..." />;
  }

  if (error || !mentor) {
    return (
      <ErrorState
        message={error || 'Mentor not found.'}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/mentors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Mentors
      </Link>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {mentor.fullName}
            </h1>
            <p className="mt-1 text-sm font-semibold text-teal-800">
              {mentor.title}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {mentor.organization}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {mentor.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {mentor.languages.join(', ')}
              </span>
            </div>
          </div>

          {(!isAuthenticated || user?.role === 'YOUTH') && (
            <Button
              variant="primary"
              disabled={mentor.availability === 'UNAVAILABLE'}
              onClick={handleOpenRequest}
            >
              Request Mentorship
            </Button>
          )}
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">About</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            {mentor.bio}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            Areas of Expertise
          </h2>
          <div className="flex flex-wrap gap-2">
            {mentor.expertise.map((item) => (
              <span
                key={item}
                className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 border border-teal-200"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-3 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-200/80 text-center">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {mentor.yearsOfExperience}+ yrs
            </p>
            <p className="text-xs text-slate-500">Experience</p>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900">
              {mentor.menteesCount} / {mentor.maxMentees}
            </p>
            <p className="text-xs text-slate-500">Active Mentees</p>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900">
              {mentor.availability}
            </p>
            <p className="text-xs text-slate-500">Availability</p>
          </div>
        </div>
      </article>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Request Mentorship from ${mentor.fullName}`}
      >
        <form onSubmit={handleSubmitRequest} noValidate className="space-y-4">
          <Select
            label="Focus Area"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            options={mentor.expertise.map((exp) => ({
              value: exp,
              label: exp,
            }))}
          />

          <Input
            label="Your Mentorship Goal"
            required
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            error={formErrors.goal}
            placeholder="e.g. Prepare my portfolio for web development internships"
          />

          <Textarea
            label="Introduction Message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            error={formErrors.message}
            placeholder="Introduce yourself and share what guidance you are looking for..."
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Send Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
