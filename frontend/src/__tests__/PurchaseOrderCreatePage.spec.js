import { describe, test, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import PurchaseOrderCreatePage from '../pages/PurchaseOrderCreatePage.vue';
import FormHeader from '../pages/components/FormHeader.vue';
import LineAllocationTable from '../pages/components/LineAllocationTable.vue';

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
    ],
  });
}

describe('PurchaseOrderCreatePage', () => {
  let router;

  beforeEach(() => {
    router = createTestRouter();
  });

  test('renders page header with title', () => {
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

    expect(wrapper.find('h2').text()).toBe('Create Purchase Order');
    expect(wrapper.find('.muted').text()).toContain('Create PO from approved requisitions');
  });

  test('renders FormHeader component', () => {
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

    const formHeader = wrapper.findComponent(FormHeader);
    expect(formHeader.exists()).toBe(true);
  });

  test('renders LineAllocationTable component', () => {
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

    const lineTable = wrapper.findComponent(LineAllocationTable);
    expect(lineTable.exists()).toBe(true);
  });

  test('renders save button disabled when no lines allocated', () => {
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
    });
    await wrapper.vm.$nextTick();

    const saveButton = wrapper.find('button[type="submit"]');
    expect(saveButton.attributes('disabled')).toBeUndefined();
  });

  test('renders available PR lines from mock data', () => {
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

    wrapper.vm.form.lines.push({
      prLineId: 'pr-line-001',
      itemCode: 'A',
      itemName: 'A',
      qtyOrdered: 5,
      unitPrice: 100,
      uom: 'PCS',
      siteCode: 'WH',
    });
    wrapper.vm.form.lines.push({
      prLineId: 'pr-line-002',
      itemCode: 'B',
      itemName: 'B',
      qtyOrdered: 3,
      unitPrice: 200,
      uom: 'PCS',
      siteCode: 'WH',
    });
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

    wrapper.vm.form.lines.push({
      prLineId: 'pr-line-001',
      itemCode: 'A',
      itemName: 'A',
      qtyOrdered: 5,
      unitPrice: 100000,
      uom: 'PCS',
      siteCode: 'WH',
    });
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

    // No summary card when empty
    expect(wrapper.find('.summary-grid').exists()).toBe(false);

    wrapper.vm.form.lines.push({
      prLineId: 'pr-line-001',
      itemCode: 'A',
      itemName: 'A',
      qtyOrdered: 5,
      unitPrice: 100,
      uom: 'PCS',
      siteCode: 'WH',
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.summary-grid').exists()).toBe(true);
  });

  test('validates form on submit', async () => {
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

    const form = wrapper.find('form');
    await form.trigger('submit');
    await wrapper.vm.$nextTick();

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

    wrapper.vm.form.vendorName = 'PT Jaya';
    await wrapper.vm.$nextTick();

    const form = wrapper.find('form');
    await form.trigger('submit');
    await wrapper.vm.$nextTick();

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

    wrapper.vm.form.vendorName = 'PT Jaya';
    wrapper.vm.form.lines.push({
      prLineId: 'pr-line-001',
      itemCode: 'A',
      itemName: 'A',
      qtyOrdered: 0,
      unitPrice: 100,
      uom: 'PCS',
      siteCode: 'WH',
    });
    await wrapper.vm.$nextTick();

    const form = wrapper.find('form');
    await form.trigger('submit');
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.errorMessage).toBe(
      'All lines must have quantity greater than 0'
    );
  });

  test('renders back button', () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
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

  test('renders Cancel button', () => {
    const wrapper = mount(PurchaseOrderCreatePage, {
      global: {
        plugins: [router],
        components: { FormHeader, LineAllocationTable },
        stubs: {
          RouterLink: {
            template: '<a class="btn btn-outline"><slot /></a>',
            props: ['to'],
          },
        },
      },
    });

    const cancelBtn = wrapper.find('.btn.btn-outline');
    expect(cancelBtn.exists()).toBe(true);
  });
});
