
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LoadingState } from '../../components/LoadingState';
import { Select } from '../../components/Select';
import { Textarea } from '../../components/Textarea';
import { ToastBanner } from '../../components/ToastBanner';
import { opportunityService } from '../../services/opportunityService';
import type { ApplicationMethod, OpportunityType } from '../../types';
import {
  KILIFI_LOCATIONS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_TYPE_LABELS,
} from '../../utils/constants';

export function OpportunityFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<OpportunityType>('INTERNSHIP');
  const [location, setLocation] = useState('Kilifi Town');
  const [deadline, setDeadline] = useState('');
  const [stipendOrSalary, setStipendOrSalary] = useState('');
  const [slotsAvailable, setSlotsAvailable] = useState('5');
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [applicationMethod, setApplicationMethod] =
    useState<ApplicationMethod>('PLATFORM');
  const [externalApplicationUrl, setExternalApplicationUrl] = useState('');
  const [applicationEmail, setApplicationEmail] = useState('');

  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!id) return;

    let active = true;

    opportunityService
      .getOpportunityById(id)
      .then((opp) => {
        if (!active) return;

        setTitle(opp.title);
        setType(opp.type);
        setLocation(opp.location);
        setDeadline(opp.deadline.slice(0, 10));
        setStipendOrSalary(opp.stipendOrSalary || '');
        setSlotsAvailable(
          opp.slotsAvailable ? String(opp.slotsAvailable) : ''
        );
        setDescription(opp.description);
        setRequirementsText(opp.requirements.join('\n'));
        setSkillsText(opp.requiredSkills.join(', '));
        setBenefitsText((opp.benefits || []).join('\n'));
        setApplicationMethod(opp.applicationMethod);
        setExternalApplicationUrl(opp.externalApplicationUrl || '');
        setApplicationEmail(opp.applicationEmail || '');
      })
      .catch((err) => {
        if (!active) return;

        setLoadError(
          err instanceof Error ? err.message : 'Unable to load opportunity.'
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!title.trim()) next.title = 'Title is required.';
    if (!location) next.location = 'Location is required.';

    if (!deadline) {
      next.deadline = 'Application deadline is required.';
    } else if (new Date(deadline) <= new Date()) {
      next.deadline = 'Deadline must be a future date.';
    }

    if (!description.trim() || description.trim().length < 30) {
      next.description =
        'Please provide a clear description (at least 30 characters).';
    }

    if (
      applicationMethod === 'EXTERNAL_LINK' &&
      !externalApplicationUrl.trim()
    ) {
      next.externalApplicationUrl = 'External application URL is required.';
    }

    if (applicationMethod === 'EMAIL' && !applicationEmail.trim()) {
      next.applicationEmail = 'Application email is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (
    e: React.FormEvent,
    submitStatus: 'DRAFT' | 'SUBMITTED'
  ) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setToast(null);

    const payload = {
      title: title.trim(),
      type,
      location,
      deadline: new Date(deadline).toISOString(),
      stipendOrSalary: stipendOrSalary.trim() || undefined,
      slotsAvailable: slotsAvailable ? Number(slotsAvailable) : undefined,
      description: description.trim(),
      requirements: requirementsText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      requiredSkills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: benefitsText
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean),
      applicationMethod,
      externalApplicationUrl: externalApplicationUrl.trim() || undefined,
      applicationEmail: applicationEmail.trim() || undefined,
      status: submitStatus,
    };

    try {
      if (isEditing && id) {
        await opportunityService.updateOpportunity(id, payload);
      } else {
        await opportunityService.createOpportunity(payload);
      }

      navigate('/organization/opportunities');
    } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to save opportunity.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading opportunity form..." />;
  }

  if (loadError) {
    return <ErrorState message={loadError} />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/organization/opportunities"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Opportunities
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {isEditing ? 'Edit Opportunity' : 'Post a New Opportunity'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Submitted opportunities are reviewed by PwaniPath administrators
          before receiving a Verified badge.
        </p>
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      <form className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <Input
          label="Opportunity Title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          placeholder="e.g. Junior Solar Technician Intern"
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Category"
            required
            value={type}
            onChange={(e) => setType(e.target.value as OpportunityType)}
            options={OPPORTUNITY_TYPES.map((t) => ({
              value: t,
              label: OPPORTUNITY_TYPE_LABELS[t],
            }))}
          />

          <Select
            label="Kilifi Location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            error={errors.location}
            options={KILIFI_LOCATIONS.map((l) => ({
              value: l,
              label: l,
            }))}
          />

          <Input
            label="Application Deadline"
            type="date"
            required
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            error={errors.deadline}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Stipend / Salary / Support"
            value={stipendOrSalary}
            onChange={(e) => setStipendOrSalary(e.target.value)}
            placeholder="e.g. KES 20,000 / month or Full Scholarship"
          />

          <Input
            label="Available Slots"
            type="number"
            min={1}
            value={slotsAvailable}
            onChange={(e) => setSlotsAvailable(e.target.value)}
          />
        </div>

        <Textarea
          label="Description"
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description}
          placeholder="Describe the role, responsibilities, or program structure..."
        />

        <Textarea
          label="Requirements (One per line)"
          rows={3}
          value={requirementsText}
          onChange={(e) => setRequirementsText(e.target.value)}
          placeholder="Resident of Kilifi County&#10;KCSE certificate or Diploma"
        />

        <Input
          label="Required Skills (Comma-separated)"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Digital Literacy, Communication, Solar & Renewable Energy"
        />

        <Textarea
          label="Benefits / Outcomes (One per line, optional)"
          rows={2}
          value={benefitsText}
          onChange={(e) => setBenefitsText(e.target.value)}
          placeholder="Monthly stipend&#10;Certificate of completion"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Application Method"
            value={applicationMethod}
            onChange={(e) =>
              setApplicationMethod(e.target.value as ApplicationMethod)
            }
            options={[
              { value: 'PLATFORM', label: 'Apply directly on PwaniPath' },
              { value: 'EXTERNAL_LINK', label: 'External Website Link' },
              { value: 'EMAIL', label: 'Email Application' },
            ]}
          />

          {applicationMethod === 'EXTERNAL_LINK' && (
            <Input
              label="External Application URL"
              type="url"
              required
              value={externalApplicationUrl}
              onChange={(e) => setExternalApplicationUrl(e.target.value)}
              error={errors.externalApplicationUrl}
              placeholder="https://..."
            />
          )}

          {applicationMethod === 'EMAIL' && (
            <Input
              label="Application Email"
              type="email"
              required
              value={applicationEmail}
              onChange={(e) => setApplicationEmail(e.target.value)}
              error={errors.applicationEmail}
              placeholder="careers@organization.org"
            />
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={(e) => handleSubmit(e, 'DRAFT')}
          >
            Save as Draft
          </Button>

          <Button
            type="button"
            variant="primary"
            isLoading={saving}
            onClick={(e) => handleSubmit(e, 'SUBMITTED')}
          >
            {isEditing ? 'Save & Resubmit' : 'Submit for Verification'}
          </Button>
        </div>
      </form>
    </div>
  );
}
