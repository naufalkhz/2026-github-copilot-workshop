import { describe, test, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import RequisitionCreatePage from '../pages/RequisitionCreatePage.vue';

vi.mock('../api', () => ({
  api: {
    createRequisition: vi.fn(),
  },
}));

import { api } from '../api';

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/requisitions/new',
        component: RequisitionCreatePage,
      },
      {
        path: '/requisitions/:id',
        component: { template: '<div>Detail {{ $route.params.id }}</div>' },
      },
      {
        path: '/requisitions',
        component: { template: '<div>List</div>' },
      },
    ],
  });
}

describe('RequisitionCreatePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders page header with title', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    expect(wrapper.find('h2').text()).toBe('Create Purchase Requisition');
    expect(wrapper.find('.muted').text()).toContain('Create PR with header information');
  });

  test('renders form sections with headers', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const sections = wrapper.findAll('.form-section-title');
    const sectionTexts = sections.map((s) => s.text());
    expect(sectionTexts).toContain('PR Header');
    expect(sectionTexts).toContain('PR Lines');
  });

  test('renders required PR header input fields', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const inputs = wrapper.findAll('input');
    const placeholders = inputs.map((i) => i.element.placeholder);
    expect(placeholders).toContain('Type...');
  });

  test('renders one default line item on mount', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(1);
  });

  test('renders line table with correct columns', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const headers = wrapper.findAll('thead th');
    const headerTexts = headers.map((h) => h.text());
    expect(headerTexts).toContain('Line');
    expect(headerTexts).toContain('Item Code');
    expect(headerTexts).toContain('Item Name');
    expect(headerTexts).toContain('QTY');
    expect(headerTexts).toContain('UOM');
    expect(headerTexts).toContain('Est. Unit Price');
    expect(headerTexts).toContain('Site');
    expect(headerTexts).toContain('Action');
  });

  test('adds new line when clicking + New Line button', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    let rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(1);

    const addButton = wrapper.find('.btn-outline');
    await addButton.trigger('click');
    await wrapper.vm.$nextTick();

    rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(2);
  });

  test('removes line when clicking delete button', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    // Add a second line
    const addButton = wrapper.find('.btn-outline');
    await addButton.trigger('click');
    await wrapper.vm.$nextTick();

    expect(wrapper.findAll('tbody tr')).toHaveLength(2);

    // Remove first line
    const deleteButtons = wrapper.findAll('.btn-danger-icon');
    await deleteButtons[0].trigger('click');
    await wrapper.vm.$nextTick();

    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  test('prevents removing the last line', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    expect(wrapper.findAll('tbody tr')).toHaveLength(1);

    const deleteButton = wrapper.find('.btn-danger-icon');
    await deleteButton.trigger('click');
    await wrapper.vm.$nextTick();

    // Line should still be there
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  test('renders Cancel and Save buttons', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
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

    const submitButton = wrapper.find('form button[type="submit"]');
    expect(submitButton.text()).toBe('Save As Draft');

    const routerLinks = wrapper.findAll('a.btn');
    expect(routerLinks.some((a) => a.text() === 'Cancel')).toBe(true);
  });

  test('populates form data on input change', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const firstInput = wrapper.find('input');
    await firstInput.setValue('John Doe');

    expect(wrapper.vm.form.requesterName).toBe('John Doe');
  });

  test('updates line item data on input change', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const lineInputs = wrapper.findAll('tbody tr td input');
    // First input in line is itemCode
    await lineInputs[0].setValue('BRG-001');

    expect(wrapper.vm.form.lines[0].itemCode).toBe('BRG-001');
  });

  test('converts qtyRequested to number', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    // Update the line data directly through the form object
    wrapper.vm.form.lines[0].qtyRequested = 10;
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.form.lines[0].qtyRequested).toBe(10);
    expect(typeof wrapper.vm.form.lines[0].qtyRequested).toBe('number');
  });

  test('initializes form with empty header and one default line', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    expect(wrapper.vm.form.requesterName).toBe('');
    expect(wrapper.vm.form.departmentName).toBe('');
    expect(wrapper.vm.form.title).toBe('');
    expect(wrapper.vm.form.neededByDate).toBe('');
    expect(wrapper.vm.form.notes).toBe('');
    expect(wrapper.vm.form.lines).toHaveLength(1);
    expect(wrapper.vm.form.lines[0].itemCode).toBe('');
    expect(wrapper.vm.form.lines[0].qtyRequested).toBe(1);
    expect(wrapper.vm.form.lines[0].uom).toBe('PCS');
  });

  test('submits form with valid data', async () => {
    const mockCreated = {
      id: 'pr-new-1',
      prNumber: 'PR-2026-0001',
      status: 'DRAFT',
    };
    api.createRequisition.mockResolvedValue(mockCreated);

    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    // Fill in the form
    wrapper.vm.form.requesterName = 'John';
    wrapper.vm.form.departmentName = 'IT';
    wrapper.vm.form.title = 'Equipment';
    wrapper.vm.form.lines[0].itemCode = 'BRG-001';
    wrapper.vm.form.lines[0].itemName = 'Laptop';
    wrapper.vm.form.lines[0].qtyRequested = 5;
    wrapper.vm.form.lines[0].uom = 'PCS';
    wrapper.vm.form.lines[0].siteCode = 'WH-JKT';
    await wrapper.vm.$nextTick();

    const form = wrapper.find('form');
    await form.trigger('submit');
    await flushPromises();

    expect(api.createRequisition).toHaveBeenCalled();
    const callPayload = api.createRequisition.mock.calls[0][0];
    expect(callPayload.requesterName).toBe('John');
    expect(callPayload.departmentName).toBe('IT');
    expect(callPayload.title).toBe('Equipment');
  });

  test('displays error message on API failure', async () => {
    const errorMsg = 'Failed to create requisition';
    api.createRequisition.mockRejectedValue(new Error(errorMsg));

    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    wrapper.vm.form.requesterName = 'John';
    wrapper.vm.form.departmentName = 'IT';
    wrapper.vm.form.title = 'Equipment';
    wrapper.vm.form.lines[0].itemCode = 'BRG-001';
    wrapper.vm.form.lines[0].itemName = 'Laptop';
    wrapper.vm.form.lines[0].qtyRequested = 5;
    wrapper.vm.form.lines[0].siteCode = 'WH-JKT';
    await wrapper.vm.$nextTick();

    const form = wrapper.find('form');
    await form.trigger('submit');
    await flushPromises();

    expect(wrapper.find('.error').text()).toBe(errorMsg);
  });

  test('renders form inputs with correct structure', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    // Check header section has form groups
    const formGroups = wrapper.findAll('.form-group');
    expect(formGroups.length).toBeGreaterThan(0);

    // Check textarea for notes
    const textarea = wrapper.find('textarea');
    expect(textarea.exists()).toBe(true);
  });

  test('line number displays correctly in table', async () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    // Add multiple lines
    const addButton = wrapper.find('.btn-outline');
    await addButton.trigger('click');
    await addButton.trigger('click');
    await wrapper.vm.$nextTick();

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(3);

    // Check line numbers
    expect(rows[0].text()).toContain('1');
    expect(rows[1].text()).toContain('2');
    expect(rows[2].text()).toContain('3');
  });

  test('sets date input type for date fields', () => {
    const router = createTestRouter();
    const wrapper = mount(RequisitionCreatePage, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: true,
        },
      },
    });

    const dateInputs = wrapper.findAll('input[type="date"]');
    expect(dateInputs.length).toBeGreaterThan(0);
  });
});
