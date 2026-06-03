<template>
  <section>
    <div class="topbar">
      <span class="brand">anteraja</span>
    </div>

    <div class="page-header">
      <div class="page-header-left">
        <RouterLink to="/purchase-orders" class="back-btn" title="Back to list">&#8592;</RouterLink>
        <div>
          <h2>Create Purchase Order</h2>
          <p class="muted">Pick approved PR lines and allocate order quantities</p>
        </div>
      </div>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-if="successMessage" class="success">{{ successMessage }}</p>

    <form @submit.prevent="handleSaveDraft">
      <FormHeader v-model="form" />

      <LineAllocationTable
        :lines="availableLines"
        :selected-line-ids="selectedLineIds"
        :loading="isLoadingLines"
        @toggle-line="toggleLineSelection"
        @update-line-field="updateLineField"
        @refresh-lines="loadOpenPrLines"
      />

      <div v-if="form.lines.length > 0" class="card-panel">
        <div class="summary-bar">
          <div>
            <p class="summary-label">Selected Lines</p>
            <p class="summary-lines">{{ form.lines.length }}</p>
          </div>
          <div class="summary-total-wrap">
            <p class="summary-label">Estimated Total</p>
            <p class="summary-total">{{ formatCurrency(totalEstimatedValue) }}</p>
          </div>
        </div>
      </div>

      <div class="btn-group">
        <button class="btn btn-secondary" type="submit" :disabled="form.lines.length === 0 || isSavingDraft || isSubmitting">
          {{ isSavingDraft ? 'Saving...' : 'Save As Draft' }}
        </button>
        <button class="btn btn-primary" type="button" :disabled="form.lines.length === 0 || isSavingDraft || isSubmitting" @click="handleSubmitPo">
          {{ isSubmitting ? 'Submitting...' : 'Submit PO' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../api.js';
import FormHeader from './components/FormHeader.vue';
import LineAllocationTable from './components/LineAllocationTable.vue';

const errorMessage = ref('');
const successMessage = ref('');
const isSavingDraft = ref(false);
const isSubmitting = ref(false);
const isLoadingLines = ref(false);

const form = reactive({
  vendorName: '',
  neededByDate: '',
  currency: 'IDR',
  paymentTerms: '',
  notes: '',
  lines: [],
});

const availableLines = ref([]);

const totalEstimatedValue = computed(() => {
  return form.lines.reduce((sum, line) => {
    return sum + Number(line.orderQty || 0) * Number(line.unitPrice || 0);
  }, 0);
});

const selectedLineIds = computed(() => form.lines.map((line) => line.id));

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

function toApiLine(line) {
  return {
    prLineId: line.id,
    itemCode: line.itemCode,
    itemName: line.itemName,
    qtyOrdered: Number(line.orderQty),
    unitPrice: Number(line.unitPrice || 0),
    uom: line.uom,
    siteCode: line.siteCode,
    requiredDate: line.deliveryDate || line.requiredDate || null,
  };
}

function normalizeApiLine(line) {
  return {
    id: line.id,
    prNumber: line.prNumber,
    lineNo: line.lineNo,
    itemCode: line.itemCode,
    itemName: line.itemName,
    uom: line.uom,
    qtyRequested: Number(line.qtyRequested),
    qtyAllocated: Number(line.qtyAllocated),
    orderQty: 0,
    deliveryAddress: '',
    deliveryDate: line.requiredDate ? String(line.requiredDate).slice(0, 10) : '',
    unitPrice: Number(line.estUnitPrice || 0),
    siteCode: line.siteCode,
    requiredDate: line.requiredDate || null,
  };
}

async function loadOpenPrLines() {
  try {
    isLoadingLines.value = true;
    const response = await api.getOpenPrLinesForPoAllocation();
    availableLines.value = (response.items || []).map(normalizeApiLine);

    form.lines = form.lines
      .map((selected) => availableLines.value.find((line) => line.id === selected.id))
      .filter(Boolean)
      .map((line) => ({ ...line }));
  } catch (error) {
    errorMessage.value = error.message || 'Failed to load open PR lines';
  } finally {
    isLoadingLines.value = false;
  }
}

function getRemainingQty(line) {
  return Number(line.qtyRequested) - Number(line.qtyAllocated);
}

function toggleLineSelection(lineId, checked) {
  const sourceLine = availableLines.value.find((line) => line.id === lineId);
  if (!sourceLine) {
    return;
  }

  if (checked) {
    if (!form.lines.some((line) => line.id === lineId)) {
      form.lines.push({ ...sourceLine });
    }
    return;
  }

  form.lines = form.lines.filter((line) => line.id !== lineId);
}

function updateLineField(lineId, field, value) {
  const target = availableLines.value.find((line) => line.id === lineId);
  if (!target) {
    return;
  }

  if (field === 'orderQty') {
    const qty = Number(value);
    const maxQty = getRemainingQty(target);
    target.orderQty = qty;
    if (qty > maxQty) {
      errorMessage.value = `Order QTY for ${target.itemCode} exceeds remaining quantity (${maxQty})`;
    } else {
      errorMessage.value = '';
    }
  } else if (field === 'unitPrice') {
    target.unitPrice = Number(value || 0);
  } else {
    target[field] = value;
  }

  const selected = form.lines.find((line) => line.id === lineId);
  if (selected) {
    Object.assign(selected, target);
  }
}

function handleSubmit() {
  errorMessage.value = '';

  if (!form.vendorName || !form.vendorName.trim()) {
    errorMessage.value = 'Vendor name is required';
    return;
  }

  if (form.lines.length === 0) {
    errorMessage.value = 'At least one line must be selected';
    return;
  }

  if (form.lines.some((line) => Number(line.orderQty) <= 0)) {
    errorMessage.value = 'All selected lines must have Order QTY greater than 0';
    return;
  }

  if (form.lines.some((line) => Number(line.orderQty) > getRemainingQty(line))) {
    errorMessage.value = 'Order quantity cannot exceed remaining quantity';
    return;
  }

  return true;
}

async function createPurchaseOrderRecord() {
  if (!handleSubmit()) {
    return null;
  }

  const payload = {
    vendorName: form.vendorName.trim(),
    lines: form.lines.map(toApiLine),
  };

  return api.createPurchaseOrder(payload);
}

async function handleSaveDraft() {
  errorMessage.value = '';
  successMessage.value = '';

  try {
    isSavingDraft.value = true;
    const created = await createPurchaseOrderRecord();
    if (!created) {
      return;
    }
    successMessage.value = `Purchase Order ${created.poNumber} saved as draft.`;
    await loadOpenPrLines();
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSavingDraft.value = false;
  }
}

async function handleSubmitPo() {
  errorMessage.value = '';
  successMessage.value = '';

  try {
    isSubmitting.value = true;
    const created = await createPurchaseOrderRecord();
    if (!created) {
      return;
    }
    const submitted = await api.submitPurchaseOrder(created.id);
    successMessage.value = `Purchase Order ${submitted.poNumber} submitted successfully.`;
    await loadOpenPrLines();
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(() => {
  loadOpenPrLines();
});
</script>

<style scoped>
.topbar {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 40px;
  margin: -24px -24px 0 -24px;
  background: #fff;
  border-bottom: 1px solid var(--border);
}

.brand {
  font-weight: 700;
  color: #f93d8d;
  font-size: 28px;
  line-height: 1;
}

.page-header {
  margin: 32px 0;
}

.page-header-left {
  display: flex;
  gap: 20px;
  align-items: center;
}

.back-btn {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  font-size: 24px;
  color: #fff;
  background: #f93d8d;
  text-decoration: none;
  display: grid;
  place-items: center;
}

.card-panel {
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: 24px;
  margin-bottom: 16px;
}

.summary-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.summary-lines {
  margin: 0;
  font-size: 40px;
  font-weight: 700;
}

.summary-label {
  margin: 0 0 8px;
  font-size: 24px;
  color: var(--text-muted);
}

.summary-total-wrap {
  text-align: right;
}

.summary-total {
  margin: 0;
  font-size: 48px;
  font-weight: 700;
}

.btn-group {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.btn {
  border: 0;
  border-radius: 999px;
  padding: 12px 24px;
  font-size: 24px;
  cursor: pointer;
}

.btn-primary {
  background: #f93d8d;
  color: #fff;
}

.btn-secondary {
  background: #f7b500;
  color: #fff;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: var(--error);
  margin-bottom: 16px;
  padding: 12px 16px;
  background: rgba(220, 53, 69, 0.1);
  border-radius: var(--radius-input);
  border-left: 4px solid var(--error);
}

.success {
  color: var(--success);
  margin-bottom: 16px;
  padding: 12px 16px;
  background: rgba(40, 167, 69, 0.1);
  border-radius: var(--radius-input);
  border-left: 4px solid var(--success);
}
</style>
