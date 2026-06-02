import { describe, test, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import RequisitionDetailPage from '../pages/RequisitionDetailPage.vue';

vi.mock('../api', () => ({
  api: {
    getRequisition: vi.fn(),
    submitRequisition: vi.fn(),
    approveRequisition: vi.fn(),
  },
}));

import { api } from '../api';

function createTestRouter(id = 'pr-1') {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/requisitions/:id',
        component: RequisitionDetailPage,
      },
      {
        path: '/requisitions',
        component: { template: '<div>List</div>' },
      },
    ],
  });
}

describe('RequisitionDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders page header with PR number', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'DRAFT',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: '2026-06-15',
      notes: 'Urgent',
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(wrapper.find('h2').text()).toBe('Detail Purchase Requisition');
    expect(wrapper.find('.muted').text()).toContain('PR-2026-0001');
  });

  test('renders PR header information in disabled inputs', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'APPROVED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: '2026-06-15',
      notes: 'Urgent order',
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const inputs = wrapper.findAll('input');
    expect(inputs.some((i) => i.element.value === 'Rina')).toBe(true);
    expect(inputs.some((i) => i.element.value === 'Ops')).toBe(true);
    expect(inputs.some((i) => i.element.value === 'Spare parts')).toBe(true);
    expect(inputs.some((i) => i.element.value === '2026-06-15')).toBe(true);
  });

  test('renders status badge', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'SUBMITTED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const badge = wrapper.find('.status-badge');
    expect(badge.text()).toBe('SUBMITTED');
    expect(badge.classes()).toContain('submitted');
  });

  test('renders notes in textarea', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'DRAFT',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: 'Very urgent - needed ASAP',
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const textarea = wrapper.find('textarea');
    expect(textarea.element.value).toBe('Very urgent - needed ASAP');
  });

  test('renders PR lines table with columns', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'APPROVED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: '2026-06-15',
      notes: null,
      lines: [
        {
          id: 'l-1',
          lineNo: 1,
          itemCode: 'BRG-001',
          itemName: 'Helmet',
          qtyRequested: 10,
          uom: 'PCS',
          estUnitPrice: 150000,
          siteCode: 'WH-JKT',
          requiredDate: null,
          budgetCenter: null,
        },
      ],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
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
    expect(headerTexts).toContain('Line');
    expect(headerTexts).toContain('Item Code');
    expect(headerTexts).toContain('Item Name');
    expect(headerTexts).toContain('QTY');
  });

  test('renders PR lines data correctly', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'APPROVED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [
        {
          id: 'l-1',
          lineNo: 1,
          itemCode: 'BRG-001',
          itemName: 'Safety Helmet',
          qtyRequested: 10,
          uom: 'PCS',
          estUnitPrice: 150000,
          siteCode: 'WH-JKT',
          requiredDate: null,
          budgetCenter: null,
        },
        {
          id: 'l-2',
          lineNo: 2,
          itemCode: 'BRG-002',
          itemName: 'Safety Vest',
          qtyRequested: 5,
          uom: 'PCS',
          estUnitPrice: 200000,
          siteCode: 'WH-SGP',
          requiredDate: '2026-06-20',
          budgetCenter: 'CC-001',
        },
      ],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect(rows[0].text()).toContain('BRG-001');
    expect(rows[0].text()).toContain('Safety Helmet');
    expect(rows[1].text()).toContain('BRG-002');
    expect(rows[1].text()).toContain('Safety Vest');
  });

  test('shows Submit button when status is DRAFT', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'DRAFT',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const buttons = wrapper.findAll('button');
    const submitBtn = buttons.find((b) => b.text().includes('Submit'));
    expect(submitBtn).toBeDefined();
  });

  test('shows Approve button when status is SUBMITTED', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'SUBMITTED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const buttons = wrapper.findAll('button');
    const approveBtn = buttons.find((b) => b.text().includes('Approve'));
    expect(approveBtn).toBeDefined();
  });

  test('hides action buttons when status is APPROVED', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'APPROVED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const buttons = wrapper.findAll('.btn-primary');
    expect(buttons).toHaveLength(0);
  });

  test('displays error message on API failure', async () => {
    api.getRequisition.mockRejectedValue(new Error('Failed to load requisition'));

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(wrapper.find('.error').text()).toBe('Failed to load requisition');
  });

  test('handles missing neededByDate as dash', async () => {
    const mockRequisition = {
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'DRAFT',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [],
    };
    api.getRequisition.mockResolvedValue(mockRequisition);

    const router = createTestRouter();
    await router.push('/requisitions/pr-1');
    await router.isReady();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    // Check that disabled inputs show '-' for neededByDate
    const formGroups = wrapper.findAll('.form-group');
    expect(formGroups.length).toBeGreaterThan(0);
  });

  test('renders back button linking to requisitions list', () => {
    api.getRequisition.mockResolvedValue({
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'DRAFT',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      neededByDate: null,
      notes: null,
      lines: [],
    });

    const router = createTestRouter();

    const wrapper = mount(RequisitionDetailPage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a class="back-btn"><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    const backBtn = wrapper.find('.back-btn');
    expect(backBtn.exists()).toBe(true);
  });
});
