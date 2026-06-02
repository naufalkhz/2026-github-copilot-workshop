import { describe, test, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import RequisitionListPage from '../pages/RequisitionListPage.vue';

// Mock the api module
vi.mock('../api', () => ({
  api: {
    listRequisitions: vi.fn(),
  },
}));

import { api } from '../api';

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/requisitions',
        component: RequisitionListPage,
      },
      {
        path: '/requisitions/:id',
        component: { template: '<div>Detail</div>' },
      },
      {
        path: '/requisitions/new',
        component: { template: '<div>Create</div>' },
      },
      {
        path: '/',
        component: { template: '<div>Dashboard</div>' },
      },
    ],
  });
}

describe('RequisitionListPage', () => {
  let router;

  beforeEach(() => {
    router = createTestRouter();
    vi.clearAllMocks();
  });

  test('renders page header with title and back button', () => {
    api.listRequisitions.mockResolvedValue({ items: [] });

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    expect(wrapper.find('h2').text()).toBe('Purchase Requisitions');
    expect(wrapper.find('.muted').text()).toBe('All purchase requisition records');
    expect(wrapper.find('.back-btn').exists()).toBe(true);
  });

  test('renders table with empty state', async () => {
    api.listRequisitions.mockResolvedValue({ items: [] });

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await wrapper.vm.$nextTick();

    const tbody = wrapper.find('tbody');
    expect(tbody.findAll('tr')).toHaveLength(0);
  });

  test('renders table with single requisition', async () => {
    const mockData = {
      items: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          departmentName: 'Ops',
          title: 'Spare parts',
          status: 'APPROVED',
          neededByDate: '2026-06-15',
        },
      ],
    };
    api.listRequisitions.mockResolvedValue(mockData);

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    await wrapper.vm.$nextTick();
    await new Promise((resolve) => setTimeout(resolve, 10));

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0].text()).toContain('PR-2026-0001');
    expect(rows[0].text()).toContain('Rina');
    expect(rows[0].text()).toContain('Ops');
    expect(rows[0].text()).toContain('Spare parts');
    expect(rows[0].text()).toContain('APPROVED');
    expect(rows[0].text()).toContain('2026-06-15');
  });

  test('renders multiple requisitions', async () => {
    const mockData = {
      items: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          departmentName: 'Ops',
          title: 'Spare parts',
          status: 'APPROVED',
          neededByDate: '2026-06-15',
        },
        {
          id: 'pr-2',
          prNumber: 'PR-2026-0002',
          requesterName: 'Budi',
          departmentName: 'IT',
          title: 'Computers',
          status: 'DRAFT',
          neededByDate: null,
        },
      ],
    };
    api.listRequisitions.mockResolvedValue(mockData);

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    await wrapper.vm.$nextTick();
    await new Promise((resolve) => setTimeout(resolve, 10));

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(2);
  });

  test('displays error message on API failure', async () => {
    const errorMsg = 'Failed to fetch requisitions';
    api.listRequisitions.mockRejectedValue(new Error(errorMsg));

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await wrapper.vm.$nextTick();
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(wrapper.find('.error').text()).toBe(errorMsg);
  });

  test('renders new PR button', async () => {
    api.listRequisitions.mockResolvedValue({ items: [] });

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a class="btn"><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    await wrapper.vm.$nextTick();
    
    const newButton = wrapper.find('.btn-outline');
    expect(newButton.text()).toContain('New PR');
  });

  test('renders status badge with correct class', async () => {
    const mockData = {
      items: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          departmentName: 'Ops',
          title: 'Spare parts',
          status: 'SUBMITTED',
          neededByDate: null,
        },
      ],
    };
    api.listRequisitions.mockResolvedValue(mockData);

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    await wrapper.vm.$nextTick();
    await new Promise((resolve) => setTimeout(resolve, 10));

    const badge = wrapper.find('.status-badge');
    expect(badge.exists()).toBe(true);
    expect(badge.classes()).toContain('submitted');
    expect(badge.text()).toBe('SUBMITTED');
  });

  test('renders table headers correctly', () => {
    api.listRequisitions.mockResolvedValue({ items: [] });

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    const headers = wrapper.findAll('th');
    expect(headers.map((h) => h.text())).toEqual([
      'PR Number',
      'Requester',
      'Department',
      'Title',
      'Status',
      'Needed By',
    ]);
  });

  test('handles neededByDate as dash when not provided', async () => {
    const mockData = {
      items: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          departmentName: 'Ops',
          title: 'Spare parts',
          status: 'DRAFT',
          neededByDate: null,
        },
      ],
    };
    api.listRequisitions.mockResolvedValue(mockData);

    const wrapper = mount(RequisitionListPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    await wrapper.vm.$nextTick();
    await new Promise((resolve) => setTimeout(resolve, 10));

    const lastCell = wrapper.find('tbody tr td:last-child');
    expect(lastCell.text()).toBe('-');
  });
});
