import { describe, test, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import DashboardPage from '../pages/DashboardPage.vue';

vi.mock('../api', () => ({
  api: {
    getDashboard: vi.fn(),
  },
}));

import { api } from '../api';

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        component: DashboardPage,
      },
      {
        path: '/requisitions/new',
        component: { template: '<div>Create</div>' },
      },
      {
        path: '/requisitions/:id',
        component: { template: '<div>Detail</div>' },
      },
      {
        path: '/requisitions',
        component: { template: '<div>List</div>' },
      },
    ],
  });
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders page header with title', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 0,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 0,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(wrapper.find('h2').text()).toBe('Procurement Dashboard');
    expect(wrapper.find('.muted').text()).toContain('Overview of PR, PO and GR activities');
  });

  test('renders stat cards with correct titles', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 5,
      draftPr: 2,
      submittedPr: 1,
      approvedPr: 2,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const statCards = wrapper.findAll('.stat-card');
    expect(statCards).toHaveLength(4);

    const titles = statCards.map((c) => c.find('.stat-card-title').text());
    expect(titles).toContain('Open PR');
    expect(titles).toContain('Draft');
    expect(titles).toContain('Submitted');
    expect(titles).toContain('Approved');
  });

  test('displays stat values correctly', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 10,
      draftPr: 3,
      submittedPr: 4,
      approvedPr: 3,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const values = wrapper.findAll('.stat-card-value');
    expect(values[0].text()).toBe('10');
    expect(values[1].text()).toBe('3');
    expect(values[2].text()).toBe('4');
    expect(values[3].text()).toBe('3');
  });

  test('renders new PR button', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 0,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 0,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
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

    await new Promise((resolve) => setTimeout(resolve, 10));

    const newButton = wrapper.find('.btn-outline');
    expect(newButton.exists()).toBe(true);
    expect(newButton.text()).toContain('New PR');
  });

  test('renders Recent Purchase Requisitions section', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 0,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 0,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(wrapper.find('h3').text()).toBe('Recent Purchase Requisitions');
  });

  test('renders View All link', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 0,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 0,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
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

    await new Promise((resolve) => setTimeout(resolve, 10));

    const viewAllLink = wrapper.find('.card-panel-header a');
    expect(viewAllLink.exists()).toBe(true);
    expect(viewAllLink.text()).toBe('View All');
  });

  test('renders table with correct headers', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 0,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 0,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const headers = wrapper.findAll('thead th');
    const headerTexts = headers.map((h) => h.text());
    expect(headerTexts).toEqual(['PR No', 'Requester', 'Status', 'Created']);
  });

  test('renders empty table when no recent PRs', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 0,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 0,
      recentPr: [],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(0);
  });

  test('renders recent PRs in table', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 3,
      draftPr: 1,
      submittedPr: 1,
      approvedPr: 1,
      recentPr: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          status: 'APPROVED',
          createdAt: '2026-05-01T10:00:00.000Z',
        },
        {
          id: 'pr-2',
          prNumber: 'PR-2026-0002',
          requesterName: 'Budi',
          status: 'DRAFT',
          createdAt: '2026-05-02T10:00:00.000Z',
        },
      ],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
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

    await new Promise((resolve) => setTimeout(resolve, 10));

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect(rows[0].text()).toContain('Rina');
    expect(rows[0].text()).toContain('APPROVED');
    expect(rows[1].text()).toContain('Budi');
    expect(rows[1].text()).toContain('DRAFT');
  });

  test('renders status badges with correct styling', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 2,
      draftPr: 1,
      submittedPr: 0,
      approvedPr: 1,
      recentPr: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          status: 'APPROVED',
          createdAt: '2026-05-01T10:00:00.000Z',
        },
        {
          id: 'pr-2',
          prNumber: 'PR-2026-0002',
          requesterName: 'Budi',
          status: 'DRAFT',
          createdAt: '2026-05-02T10:00:00.000Z',
        },
      ],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: (props) => ({
            template: '<a><slot /></a>',
            props: ['to'],
          }),
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const badges = wrapper.findAll('.status-badge');
    expect(badges).toHaveLength(2);
    expect(badges[0].classes()).toContain('approved');
    expect(badges[1].classes()).toContain('draft');
  });

  test('formats date correctly', async () => {
    const testDate = '2026-05-15T10:00:00.000Z';
    api.getDashboard.mockResolvedValue({
      totalPr: 1,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 1,
      recentPr: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          status: 'APPROVED',
          createdAt: testDate,
        },
      ],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: (props) => ({
            template: '<a><slot /></a>',
            props: ['to'],
          }),
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const dateCell = wrapper.find('tbody tr td:last-child');
    const dateText = dateCell.text();
    // Should contain a date in a readable format
    expect(dateText.length).toBeGreaterThan(0);
    expect(dateText).not.toBe('-');
  });

  test('displays dash for missing createdAt', async () => {
    api.getDashboard.mockResolvedValue({
      totalPr: 1,
      draftPr: 0,
      submittedPr: 0,
      approvedPr: 1,
      recentPr: [
        {
          id: 'pr-1',
          prNumber: 'PR-2026-0001',
          requesterName: 'Rina',
          status: 'APPROVED',
          createdAt: null,
        },
      ],
    });

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: (props) => ({
            template: '<a><slot /></a>',
            props: ['to'],
          }),
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const dateCell = wrapper.find('tbody tr td:last-child');
    expect(dateCell.text()).toBe('-');
  });

  test('updates stats when data is loaded', async () => {
    const mockStats = {
      totalPr: 5,
      draftPr: 2,
      submittedPr: 1,
      approvedPr: 2,
      recentPr: [],
    };
    api.getDashboard.mockResolvedValue(mockStats);

    const router = createTestRouter();
    const wrapper = mount(DashboardPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(wrapper.vm.stats.totalPr).toBe(5);
    expect(wrapper.vm.stats.draftPr).toBe(2);
    expect(wrapper.vm.stats.submittedPr).toBe(1);
    expect(wrapper.vm.stats.approvedPr).toBe(2);
  });
});
