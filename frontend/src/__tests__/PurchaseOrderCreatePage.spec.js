import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PurchaseOrderCreatePage from '../pages/PurchaseOrderCreatePage.vue';
import FormHeader from '../pages/components/FormHeader.vue';
import LineAllocationTable from '../pages/components/LineAllocationTable.vue';
import * as apiModule from '../api.js';

// Mock data for tests
const mockPrLines = [
  {
    id: 'pr-line-001',
    prId: 'pr-1',
    prNumber: 'PR-2026-0001',
    lineNo: 1,
    itemCode: 'BRG-001',
    itemName: 'Safety Helmet',
    qtyRequested: 10,
    qtyAllocated: 0,
    uom: 'PCS',
    estUnitPrice: 150000,
    siteCode: 'WH-JKT',
    requiredDate: null,
  },
  {
    id: 'pr-line-002',
    prId: 'pr-1',
    prNumber: 'PR-2026-0001',
    lineNo: 2,
    itemCode: 'BRG-002',
    itemName: 'Safety Vest',
    qtyRequested: 5,
    qtyAllocated: 0,
    uom: 'PCS',
    estUnitPrice: 200000,
    siteCode: 'WH-JKT',
    requiredDate: null,
  },
];

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/purchase-orders/new',
        component: PurchaseOrderCreatePage,
      },
      {
        path: '/purchase-orders',
        component: { template: '<div>List</div>' },
      },
      {
        path: '/purchase-orders/:id',
        component: { template: '<div>Detail</div>' },
      },
    ],
  });
}

describe('PurchaseOrderCreatePage', () => {
  let router;

  beforeEach(() => {
    router = createTestRouter();
    // Mock API
    vi.spyOn(apiModule.api, 'getOpenPrLinesForPoAllocation').mockResolvedValue({
      items: mockPrLines,
    });
    vi.spyOn(apiModule.api, 'createPurchaseOrder').mockResolvedValue({
      id: 'po-1',
      poNumber: 'PO-2026-0001',
      status: 'DRAFT',
      vendorName: 'Test Vendor',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders page header with title', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    expect(wrapper.find('h2').text()).toBe('Create Purchase Order');
    expect(wrapper.find('.muted').text()).toContain('Create PO from approved requisitions');
  });

  test('loads available PR lines on mount', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    expect(apiModule.api.getOpenPrLinesForPoAllocation).toHaveBeenCalled();
    expect(wrapper.vm.availableLines).toHaveLength(2);
  });

  test('renders FormHeader component', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const formHeader = wrapper.findComponent(FormHeader);
    expect(formHeader.exists()).toBe(true);
  });

  test('renders LineAllocationTable component', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const lineTable = wrapper.findComponent(LineAllocationTable);
    expect(lineTable.exists()).toBe(true);
  });

  test('renders save button disabled when no lines allocated', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const saveButton = wrapper.find('button[type="submit"]');
    expect(saveButton.attributes('disabled')).toBeDefined();
  });

  test('enables save button when lines are allocated', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    // Add a line through the form
    wrapper.vm.form.vendorName = 'PT Jaya';
    wrapper.vm.form.lines.push({
      prLineId: 'pr-line-001',
      itemCode: 'BRG-001',
      itemName: 'Safety Helmet',
      qtyOrdered: 5,
      unitPrice: 150000,
      uom: 'PCS',
      siteCode: 'WH-JKT',
      lineNo: 1,
      prNumber: 'PR-2026-0001',
    });
    await wrapper.vm.$nextTick();

    const saveButton = wrapper.find('button[type="submit"]');
    expect(saveButton.attributes('disabled')).toBeUndefined();
  });

  test('renders available PR lines after loading', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const lineTable = wrapper.findComponent(LineAllocationTable);
    expect(lineTable.props('lines')).toHaveLength(2);
  });

  test('adds line allocation from available lines', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const prLine = wrapper.vm.availableLines[0];
    wrapper.vm.addLineAllocation(prLine);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines).toHaveLength(1);
    expect(wrapper.vm.form.lines[0].prLineId).toBe(prLine.id);
  });

  test('prevents adding same line twice', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const prLine = wrapper.vm.availableLines[0];
    wrapper.vm.addLineAllocation(prLine);
    await wrapper.vm.$nextTick();

    wrapper.vm.addLineAllocation(prLine);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines).toHaveLength(1);
    expect(wrapper.vm.errorMessage).toBe('Line already allocated');
  });

  test('removes line allocation', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const prLine = wrapper.vm.availableLines[0];
    wrapper.vm.addLineAllocation(prLine);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines).toHaveLength(1);

    wrapper.vm.removeLineAllocation(0);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines).toHaveLength(0);
  });

  test('validates quantity does not exceed available amount', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    const prLine = wrapper.vm.availableLines[0];
    wrapper.vm.addLineAllocation(prLine);
    await wrapper.vm.$nextTick();

    // Try to allocate more than available
    wrapper.vm.updateAllocationQty(0, prLine.qtyRequested + 1);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.errorMessage).toContain('exceeds available amount');
  });

  test('calculates total allocated quantity correctly', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    // Add two lines with quantities
    wrapper.vm.addLineAllocation(wrapper.vm.availableLines[0]);
    wrapper.vm.form.lines[0].qtyOrdered = 5;
    wrapper.vm.addLineAllocation(wrapper.vm.availableLines[1]);
    wrapper.vm.form.lines[1].qtyOrdered = 3;
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.totalAllocatedQty).toBe(8);
  });

  test('calculates total estimated value correctly', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    // Add line with quantity and price
    wrapper.vm.addLineAllocation(wrapper.vm.availableLines[0]);
    wrapper.vm.form.lines[0].qtyOrdered = 5;
    wrapper.vm.form.lines[0].unitPrice = 100000;
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.totalEstimatedValue).toBe(500000);
  });

  test('displays summary card when lines are allocated', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    // Initially, no summary card
    expect(wrapper.text()).not.toContain('Allocation Summary');

    // Add a line
    wrapper.vm.addLineAllocation(wrapper.vm.availableLines[0]);
    wrapper.vm.form.lines[0].qtyOrdered = 5;
    await wrapper.vm.$nextTick();

    // Summary card should appear
    expect(wrapper.text()).toContain('Allocation Summary');
  });

  test('validates form on submit - requires vendor name', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    wrapper.vm.addLineAllocation(wrapper.vm.availableLines[0]);
    wrapper.vm.form.lines[0].qtyOrdered = 5;
    await wrapper.vm.$nextTick();

    // Try submit without vendor name
    await wrapper.vm.handleSubmit();

    expect(wrapper.vm.errorMessage).toBe('Vendor name is required');
  });

  test('validates at least one line is allocated on submit', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    wrapper.vm.form.vendorName = 'PT Jaya';
    await wrapper.vm.$nextTick();

    await wrapper.vm.handleSubmit();

    expect(wrapper.vm.errorMessage).toBe('At least one line must be allocated');
  });

  test('validates all lines have quantities on submit', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    wrapper.vm.form.vendorName = 'PT Jaya';
    wrapper.vm.addLineAllocation(wrapper.vm.availableLines[0]);
    wrapper.vm.form.lines[0].qtyOrdered = 0;
    await wrapper.vm.$nextTick();

    await wrapper.vm.handleSubmit();

    expect(wrapper.vm.errorMessage).toBe('All lines must have quantity greater than 0');
  });

  test('renders back button', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    // Back button is rendered via RouterLink with back-btn class
    expect(wrapper.find('.back-btn').exists()).toBe(true);
  });

  test('renders Cancel button', async () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    });

    await flushPromises();

    // Cancel button is a RouterLink with btn-outline class
    const cancelLinks = wrapper.findAll('a.btn.btn-outline');
    expect(cancelLinks.length).toBeGreaterThan(0);
  });
});
