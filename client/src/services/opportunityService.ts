
import type {
  Opportunity,
  OpportunityQueryParams,
  PaginatedResponse,
  SavedOpportunity,
} from '../types';
import { apiClient, ApiClientError, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export interface CreateOpportunityPayload {
  title: string;
  type: Opportunity['type'];
  location: string;
  isRemote?: boolean;
  description: string;
  requirements: string[];
  requiredSkills: string[];
  benefits?: string[];
  stipendOrSalary?: string;
  deadline: string;
  applicationMethod: Opportunity['applicationMethod'];
  externalApplicationUrl?: string;
  applicationEmail?: string;
  slotsAvailable?: number;
  status?: 'DRAFT' | 'SUBMITTED';
}

type ApiOpportunity = Omit<
  Opportunity,
  'organizationName' | 'organizationVerified' | 'applicantsCount'
> & {
  organization?: {
    name?: string;
    isVerified?: boolean;
  };
};

const SAVED_OPPORTUNITIES_KEY = 'pwaniPathSavedOpportunities';

const getLocalSavedOpportunities = (): SavedOpportunity[] => {
  try {
    const saved = localStorage.getItem(SAVED_OPPORTUNITIES_KEY);
    return saved ? JSON.parse(saved) as SavedOpportunity[] : [];
  } catch {
    return [];
  }
};

const setLocalSavedOpportunities = (saved: SavedOpportunity[]): void => {
  localStorage.setItem(SAVED_OPPORTUNITIES_KEY, JSON.stringify(saved));
};

export const opportunityService = {
  async getOpportunities(
    params: OpportunityQueryParams = {}
  ): Promise<PaginatedResponse<Opportunity>> {
    if (!USE_MOCK_API) {
      const response = await apiClient.get<ApiOpportunity[]>('/opportunities');

      let opportunities: Opportunity[] = response.map((item) => ({
        ...item,
        organizationName: item.organization?.name ?? 'Unknown Organization',
        organizationVerified: item.organization?.isVerified ?? true,
        applicantsCount: 0,
      }));

      if (params.search?.trim()) {
        const search = params.search.trim().toLowerCase();

        opportunities = opportunities.filter((opp) =>
          [
            opp.title,
            opp.organizationName,
            opp.description,
            opp.location,
            ...opp.requiredSkills,
          ]
            .join(' ')
            .toLowerCase()
            .includes(search)
        );
      }

      if (params.type) {
        opportunities = opportunities.filter(
          (opp) => opp.type === params.type
        );
      }

      if (params.location) {
        opportunities = opportunities.filter(
          (opp) => opp.location === params.location
        );
      }

      if (params.status) {
        opportunities = opportunities.filter(
          (opp) => opp.status === params.status
        );
      }

      const page = params.page ?? 1;
      const limit = params.limit ?? 6;
      const total = opportunities.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const start = (page - 1) * limit;

      return {
        items: opportunities.slice(start, start + limit),
        total,
        page,
        limit,
        totalPages,
      };
    }

    const page = params.page ?? 1;
    const limit = params.limit ?? 6;
    const search = params.search?.trim().toLowerCase() || '';

    let filtered = mockStore.opportunities.filter((opp) => {
      if (params.status) {
        if (opp.status !== params.status) return false;
      } else {
        if (params.verifiedOnly) {
          if (opp.status !== 'VERIFIED') return false;
        } else if (!['VERIFIED', 'SUBMITTED', 'UNDER_REVIEW'].includes(opp.status)) {
          return false;
        }
      }

      if (params.type && opp.type !== params.type) return false;
      if (params.location && opp.location !== params.location) return false;

      if (search) {
        const haystack = [
          opp.title,
          opp.organizationName,
          opp.description,
          opp.location,
          ...opp.requiredSkills,
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(search)) return false;
      }

      return true;
    });

    filtered = filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return mockDelay({ items, total, page, limit, totalPages });
  },

  async getOpportunityById(id: string): Promise<Opportunity> {
    if (!USE_MOCK_API) {
      const response = await apiClient.get<ApiOpportunity[]>('/opportunities');
      const found = response.find((item) => item.id === id);

      if (!found) {
        throw new ApiClientError('Opportunity not found.', 404);
      }

      return {
        ...found,
        organizationName: found.organization?.name ?? 'Unknown Organization',
        organizationVerified: found.organization?.isVerified ?? true,
        applicantsCount: 0,
      };
    }

    const found = mockStore.opportunities.find((o) => o.id === id);

    if (!found) {
      throw new ApiClientError('Opportunity not found.', 404);
    }

    return mockDelay(found);
  },

  async createOpportunity(payload: CreateOpportunityPayload): Promise<Opportunity> {
    if (!USE_MOCK_API) {
      const { status, ...createPayload } = payload;

      const created = await apiClient.post<ApiOpportunity>(
        '/opportunities',
        createPayload
      );

      if (status === 'SUBMITTED') {
        await apiClient.post(`/opportunities/${created.id}/submit`);
      }

      return {
        ...created,
        organizationName: created.organization?.name ?? 'Unknown Organization',
        organizationVerified: created.organization?.isVerified ?? false,
        applicantsCount: 0,
      };
    }

    const user = authService.getCurrentUser();
    const org =
      mockStore.organizations.find((o) => o.userId === user?.id) ||
      mockStore.organizations[0];

    const now = new Date().toISOString();

    const created: Opportunity = {
      id: `opp-${Date.now()}`,
      title: payload.title,
      organizationId: org.id,
      organizationName: org.name,
      organizationVerified: org.isVerified,
      type: payload.type,
      status: payload.status || 'SUBMITTED',
      location: payload.location,
      isRemote: payload.isRemote,
      description: payload.description,
      requirements: payload.requirements,
      requiredSkills: payload.requiredSkills,
      benefits: payload.benefits,
      stipendOrSalary: payload.stipendOrSalary,
      deadline: payload.deadline,
      applicationMethod: payload.applicationMethod,
      externalApplicationUrl: payload.externalApplicationUrl,
      applicationEmail: payload.applicationEmail,
      slotsAvailable: payload.slotsAvailable,
      applicantsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    mockStore.opportunities.unshift(created);
    return mockDelay(created);
  },

  async updateOpportunity(
    id: string,
    payload: Partial<CreateOpportunityPayload>
  ): Promise<Opportunity> {
    if (!USE_MOCK_API) {
      const { status, ...updatePayload } = payload;

      const updated = await apiClient.patch<ApiOpportunity>(
        `/opportunities/${id}`,
        updatePayload
      );

      if (status === 'SUBMITTED') {
        await apiClient.post(`/opportunities/${id}/submit`);
      }

      return {
        ...updated,
        organizationName: updated.organization?.name ?? 'Unknown Organization',
        organizationVerified: updated.organization?.isVerified ?? false,
        applicantsCount: 0,
      };
    }

    const idx = mockStore.opportunities.findIndex((o) => o.id === id);

    if (idx === -1) {
      throw new ApiClientError('Opportunity not found.', 404);
    }

    const updated: Opportunity = {
      ...mockStore.opportunities[idx],
      ...payload,
      updatedAt: new Date().toISOString(),
    };

    mockStore.opportunities[idx] = updated;
    return mockDelay(updated);
  },

  async getSavedOpportunities(): Promise<SavedOpportunity[]> {
    if (!USE_MOCK_API) {
      return getLocalSavedOpportunities();
    }

    return mockDelay(mockStore.savedOpportunities);
  },

  async saveOpportunity(opportunityId: string): Promise<SavedOpportunity> {
    if (!USE_MOCK_API) {
      const saved = getLocalSavedOpportunities();
      const existing = saved.find(
        (item) => item.opportunityId === opportunityId
      );

      if (existing) return existing;

      const opportunity = await this.getOpportunityById(opportunityId);

      const newSaved: SavedOpportunity = {
        id: `saved-${Date.now()}`,
        opportunityId,
        opportunity,
        savedAt: new Date().toISOString(),
      };

      setLocalSavedOpportunities([newSaved, ...saved]);
      return newSaved;
    }

    const existing = mockStore.savedOpportunities.find(
      (s) => s.opportunityId === opportunityId
    );

    if (existing) return mockDelay(existing);

    const opp = mockStore.opportunities.find((o) => o.id === opportunityId);

    if (!opp) {
      throw new ApiClientError('Opportunity not found.', 404);
    }

    const saved: SavedOpportunity = {
      id: `sav-${Date.now()}`,
      opportunityId,
      opportunity: opp,
      savedAt: new Date().toISOString(),
    };

    mockStore.savedOpportunities.unshift(saved);
    return mockDelay(saved);
  },

  async removeSavedOpportunity(opportunityId: string): Promise<void> {
    if (!USE_MOCK_API) {
      const saved = getLocalSavedOpportunities().filter(
        (item) => item.opportunityId !== opportunityId
      );

      setLocalSavedOpportunities(saved);
      return;
    }

    mockStore.savedOpportunities = mockStore.savedOpportunities.filter(
      (s) => s.opportunityId !== opportunityId
    );

    await mockDelay(undefined, 150);
  },
};
