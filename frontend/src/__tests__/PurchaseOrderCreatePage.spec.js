import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PurchaseOrderCreatePage from '../pages/PurchaseOrderCreatePage.vue';
import * as apiModule from '../api.js';

const mockPrLines = [
  {
    id: 'pr-line-001',
    prId: 'pr-1',
    prNumber: 'PR-2026-0001',
    lineNo: 1,
    itemCode: 'BRG-001',
    itemName: 'Safety Helmet',
    qtyRequested: 10,
    qtyAllocated: 2,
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
      { path: '/purchase-orders/new', component: PurchaseOrderCreatePage },
      { path: '/purchase-orders', component: { template: '<div>List</div>' } },
      { path: '/purchase-orders/:id', component: { template: '<div>Detail</div>' } },
    ],
  });
}

function mountPage() {
  const router = createTestRouter();
  return mount(PurchaseOrderCreatePage, {
    global: {
      plugins: [router],
      stubs: {
        RouterLink: {
          template: '<a><slot /></a>',
        },
      },
    },
  });
}

describe('PurchaseOrderCreatePage', () => {
  beforeEach(() => {
    vi.spyOn(apiModule.api, 'getOpenPrLinesForPoAllocation').mockResolvedValue({ items: mockPrLines });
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

  test('renders page title and subtitle', async () => {
    const wrapper = mountPage();
    await flushPromises();

    expect(wrapper.find('h2').text()).toBe('Create Purchase Order');
    expect(wrapper.find('.muted').text()).toContain('Pick approved PR lines and allocate order quantities');
  });

  test('loads open PR lines on mount', async () => {
    const wrapper = mountPage();
    await flushPromises();

    expect(apiModule.api.getOpenPrLinesForPoAllocation).toHaveBeenCalledTimes(1);
    expect(wrapper.vm.availableLines).toHaveLength(2);
  });

  test('disables save button when no selected lines', async () => {
    const wrapper = mountPage();
    await flushPromises();

    const saveButton = wrapper.find('button[type="submit"]');
    expect(saveButton.attributes('disabled')).toBeDefined();
  });

  test('enables save button after selecting a line', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.toggleLineSelection('pr-line-001', true);
    await wrapper.vm.$nextTick();

    const saveButton = wrapper.find('button[type="submit"]');
    expect(saveButton.attributes('disabled')).toBeUndefined();
  });

  test('adds and removes selected lines via toggleLineSelection', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.toggleLineSelection('pr-line-001', true);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines).toHaveLength(1);
    expect(wrapper.vm.form.lines[0].id).toBe('pr-line-001');

    wrapper.vm.toggleLineSelection('pr-line-001', false);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines).toHaveLength(0);
  });

  test('sets error when order quantity exceeds remaining quantity', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.toggleLineSelection('pr-line-001', true);
    await wrapper.vm.$nextTick();

    wrapper.vm.updateLineField('pr-line-001', 'orderQty', 99);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.errorMessage).toContain('exceeds remaining quantity');
  });

  test('calculates total estimated value from selected lines', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.toggleLineSelection('pr-line-001', true);
    wrapper.vm.updateLineField('pr-line-001', 'orderQty', 2);
    wrapper.vm.updateLineField('pr-line-001', 'unitPrice', 50000);
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.totalEstimatedValue).toBe(100000);
  });

  test('validates vendor name is required', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.toggleLineSelection('pr-line-001', true);
    wrapper.vm.updateLineField('pr-line-001', 'orderQty', 1);
    await wrapper.vm.$nextTick();

    wrapper.vm.handleSubmit();

    expect(wrapper.vm.errorMessage).toBe('Vendor name is required');
  });

  test('validates at least one selected line', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.form.vendorName = 'PT Jaya';
    await wrapper.vm.$nextTick();

    wrapper.vm.handleSubmit();

    expect(wrapper.vm.errorMessage).toBe('At least one line must be selected');
  });

  test('validates all selected lines have order quantity', async () => {
    const wrapper = mountPage();
    await flushPromises();

    wrapper.vm.form.vendorName = 'PT Jaya';
    wrapper.vm.toggleLineSelection('pr-line-001', true);
    wrapper.vm.updateLineField('pr-line-001', 'orderQty', 0);
    await wrapper.vm.$nextTick();

    wrapper.vm.handleSubmit();

    expect(wrapper.vm.errorMessage).toBe('All selected lines must have Order QTY greater than 0');
  });

  test('renders back button', async () => {
    const wrapper = mountPage();
    await flushPromises();

    expect(wrapper.find('.back-btn').exists()).toBe(true);
  });
});
