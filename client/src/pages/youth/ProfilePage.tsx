
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LoadingState } from '../../components/LoadingState';
import { ProfileCompletion } from '../../components/ProfileCompletion';
import { Select } from '../../components/Select';
import { Textarea } from '../../components/Textarea';
import { ToastBanner } from '../../components/ToastBanner';
import { profileService } from '../../services/profileService';
import type { EducationEntry, OpportunityType, Profile } from '../../types';
import {
  KILIFI_LOCATIONS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_TYPE_LABELS,
} from '../../utils/constants';
import { calculateProfileCompletion } from '../../utils/formatters';

export function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Education quick add state
  const [institution, setInstitution] = useState('');
  const [qualification, setQualification] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [startYear, setStartYear] = useState('2022');
  const [endYear, setEndYear] = useState('2025');

  // Custom tags
  const [customSkill, setCustomSkill] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [careerInput, setCareerInput] = useState('');

  const fetchProfile = useCallback(
    () => profileService.getMyProfile(),
    []
  );

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchProfile();
      setProfile(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load profile.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchProfile]);

  useEffect(() => {
    let active = true;

    fetchProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load profile.'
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
  }, [fetchProfile]);

  // Add a skill selected by the user
  const handleAddCustomSkill = () => {
    if (!profile || !customSkill.trim()) return;

    const newSkill = customSkill.trim();

    const alreadyExists = profile.skills.some(
      (skill) => skill.toLowerCase() === newSkill.toLowerCase()
    );

    if (alreadyExists) {
      setCustomSkill('');
      return;
    }

    setProfile({
      ...profile,
      skills: [...profile.skills, newSkill],
    });

    setCustomSkill('');
  };

  // Remove an individual user-added skill
  const removeSkill = (skillToRemove: string) => {
    if (!profile) return;

    setProfile({
      ...profile,
      skills: profile.skills.filter((skill) => skill !== skillToRemove),
    });
  };

  const togglePreferredType = (type: OpportunityType) => {
    if (!profile) return;

    const exists = profile.preferredOpportunityTypes.includes(type);

    setProfile({
      ...profile,
      preferredOpportunityTypes: exists
        ? profile.preferredOpportunityTypes.filter((t) => t !== type)
        : [...profile.preferredOpportunityTypes, type],
    });
  };

  const handleAddEducation = () => {
    if (!profile || !institution.trim() || !qualification.trim()) return;

    const newEdu: EducationEntry = {
      id: `edu-${Date.now()}`,
      institution: institution.trim(),
      qualification: qualification.trim(),
      fieldOfStudy: fieldOfStudy.trim() || 'General',
      startYear: Number(startYear) || 2022,
      endYear: endYear ? Number(endYear) : undefined,
    };

    setProfile({
      ...profile,
      education: [...profile.education, newEdu],
    });

    setInstitution('');
    setQualification('');
    setFieldOfStudy('');
  };

  const handleRemoveEducation = (eduId: string) => {
    if (!profile) return;

    setProfile({
      ...profile,
      education: profile.education.filter((e) => e.id !== eduId),
    });
  };

  const handleAddTag = (
    field: 'interests' | 'careerInterests',
    value: string,
    clear: () => void
  ) => {
    if (!profile || !value.trim()) return;

    if (!profile[field].includes(value.trim())) {
      setProfile({
        ...profile,
        [field]: [...profile[field], value.trim()],
      });
    }

    clear();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const errs: Record<string, string> = {};

    if (!profile.fullName.trim()) {
      errs.fullName = 'Full name is required.';
    }

    if (!profile.location.trim()) {
      errs.location = 'Location is required.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setToast(null);

    try {
      const updated = await profileService.updateMyProfile(profile);
      setProfile(updated);
      setToast({
        type: 'success',
        message: 'Your profile has been saved and updated.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading your profile..." />;

  if (error || !profile) {
    return (
      <ErrorState
        message={error || 'Profile unavailable.'}
        onRetry={handleRetry}
      />
    );
  }

  const liveCompletion = calculateProfileCompletion(profile);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your personal details, education, and skills up to date so
          organizations and mentors can understand your background.
        </p>
      </div>

      <ProfileCompletion percentage={liveCompletion} showEditLink={false} />

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      <form onSubmit={handleSave} noValidate className="space-y-6">
        {/* Personal Info */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Personal Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={profile.fullName}
              onChange={(e) =>
                setProfile({ ...profile, fullName: e.target.value })
              }
              error={fieldErrors.fullName}
            />

            <Input
              label="Email Address"
              type="email"
              value={profile.email}
              disabled
              helperText="Account email cannot be changed here."
            />

            <Input
              label="Phone Number"
              type="tel"
              value={profile.phone || ''}
              onChange={(e) =>
                setProfile({ ...profile, phone: e.target.value })
              }
              placeholder="+254 712 345 678"
            />

            <Select
              label="Primary Kilifi Location"
              required
              value={profile.location}
              onChange={(e) =>
                setProfile({ ...profile, location: e.target.value })
              }
              error={fieldErrors.location}
              options={KILIFI_LOCATIONS.map((l) => ({
                value: l,
                label: l,
              }))}
            />
          </div>

          <Textarea
            label="Short Bio"
            rows={3}
            value={profile.bio || ''}
            onChange={(e) =>
              setProfile({ ...profile, bio: e.target.value })
            }
            placeholder="Share a brief summary of your background, goals, and strengths..."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="LinkedIn URL (Optional)"
              type="url"
              value={profile.linkedinUrl || ''}
              onChange={(e) =>
                setProfile({ ...profile, linkedinUrl: e.target.value })
              }
              placeholder="https://linkedin.com/in/..."
            />

            <Input
              label="Portfolio / GitHub URL (Optional)"
              type="url"
              value={profile.portfolioUrl || ''}
              onChange={(e) =>
                setProfile({ ...profile, portfolioUrl: e.target.value })
              }
              placeholder="https://..."
            />
          </div>
        </section>

        {/* Education */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Education</h2>

          {profile.education.length > 0 && (
            <ul className="space-y-2">
              {profile.education.map((edu) => (
                <li
                  key={edu.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {edu.qualification} — {edu.institution}
                    </p>
                    <p className="text-xs text-slate-600">
                      {edu.fieldOfStudy} ({edu.startYear} – {edu.endYear || 'Present'})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveEducation(edu.id)}
                    aria-label={`Remove ${edu.qualification}`}
                    className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-3 rounded-lg border border-dashed border-slate-300 p-4 sm:grid-cols-2">
            <Input
              label="Institution"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. Pwani University or Kilifi VTC"
            />

            <Input
              label="Qualification"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="e.g. Diploma in IT / KCSE"
            />

            <Input
              label="Field of Study"
              value={fieldOfStudy}
              onChange={(e) => setFieldOfStudy(e.target.value)}
              placeholder="e.g. Computer Science"
            />

            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Start Year"
                type="number"
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
              />

              <Input
                label="End Year"
                type="number"
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddEducation}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Add Education Entry
              </Button>
            </div>
          </div>
        </section>

        {/* Skills */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">My Skills</h2>
            <p className="mt-1 text-xs text-slate-500">
              Add skills you have learned or developed. You can remove them anytime.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {profile.skills.length === 0 ? (
              <p className="text-sm text-slate-400">
                You haven't added any skills yet.
              </p>
            ) : (
              profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-sm text-teal-800"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="font-bold text-teal-700 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>

          <div className="flex max-w-sm gap-2">
            <input
              type="text"
              aria-label="Add a skill"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomSkill();
                }
              }}
              placeholder="Enter a skill..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddCustomSkill}
            >
              Add Skill
            </Button>
          </div>
        </section>

        {/* Preferred Opportunity Types & Interests */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Preferred Opportunity Types
            </h2>

            <div className="mt-3 flex flex-wrap gap-2">
              {OPPORTUNITY_TYPES.map((type) => {
                const selected =
                  profile.preferredOpportunityTypes.includes(type);

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => togglePreferredType(type)}
                    aria-pressed={selected}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {OPPORTUNITY_TYPE_LABELS[type]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 pt-2 border-t border-slate-100">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Interests
              </h3>

              <div className="flex flex-wrap gap-1.5">
                {profile.interests.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {item}
                    <button
                      type="button"
                      aria-label={`Remove interest ${item}`}
                      onClick={() =>
                        setProfile({
                          ...profile,
                          interests: profile.interests.filter(
                            (i) => i !== item
                          ),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Add interest"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  placeholder="e.g. Marine Conservation"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleAddTag('interests', interestInput, () =>
                      setInterestInput('')
                    )
                  }
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Career Interests
              </h3>

              <div className="flex flex-wrap gap-1.5">
                {profile.careerInterests.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800"
                  >
                    {item}
                    <button
                      type="button"
                      aria-label={`Remove career interest ${item}`}
                      onClick={() =>
                        setProfile({
                          ...profile,
                          careerInterests: profile.careerInterests.filter(
                            (i) => i !== item
                          ),
                        })
                      }
                      className="text-teal-500 hover:text-rose-600"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Add career interest"
                  value={careerInput}
                  onChange={(e) => setCareerInput(e.target.value)}
                  placeholder="e.g. Software Engineering"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleAddTag('careerInterests', careerInput, () =>
                      setCareerInput('')
                    )
                  }
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={saving}
          >
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
