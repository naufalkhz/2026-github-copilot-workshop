<template>
  <section>
    <!-- Page header -->
    <div class="page-header">
      <div class="page-header-left">
        <RouterLink to="/purchase-orders" class="back-btn" title="Back to list">&#8592;</RouterLink>
        <div>
          <h2>Create Purchase Order</h2>
          <p class="muted">Create PO from approved requisitions with line allocations</p>
        </div>
      </div>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <form @submit.prevent="handleSubmit">
      <!-- PO Header card -->
      <FormHeader v-model="form" />

      <!-- Open PR Lines card -->
      <div class="card-panel" v-if="availableLines.length > 0">
        <p class="form-section-title">Available PR Lines to Allocate</p>
        <p class="help-text">Select requisitions and allocate quantities from available lines</p>
        <LineAllocationTable
          :lines="availableLines"
          :allocations="form.lines"
          @add-line="addLineAllocation"
          @remove-line="removeLineAllocation"
          @update-qty="updateAllocationQty"
        />
      </div>

      <!-- Summary card -->
      <div v-if="form.lines.length > 0" class="card-panel">
        <p class="form-section-title">Allocation Summary</p>
        <div class="summary-grid">
          <div class="summary-item">
            <span class="summary-label">Total Lines</span>
            <span class="summary-value">{{ form.lines.length }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Total Quantity</span>
            <span class="summary-value">{{ totalAllocatedQty }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Total Value (est.)</span>
            <span class="summary-value">{{ formatCurrency(totalEstimatedValue) }}</span>
          </div>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="btn-group">
        <RouterLink to="/purchase-orders" class="btn btn-outline">Cancel</RouterLink>
        <button class="btn btn-primary" type="submit" :disabled="form.lines.length === 0">
          Save As Draft
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import FormHeader from './components/FormHeader.vue';
import LineAllocationTable from './components/LineAllocationTable.vue';

// Mock data - in real app, fetch from API
const mockOpenLines = [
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
  },
];

const errorMessage = ref('');

const form = reactive({
  vendorName: '',
  lines: [],
});

const availableLines = ref(mockOpenLines);

const totalAllocatedQty = computed(() => {
  return form.lines.reduce((sum, line) => sum + Number(line.qtyOrdered || 0), 0);
});

const totalEstimatedValue = computed(() => {
  return form.lines.reduce((sum, line) => {
    return sum + (Number(line.qtyOrdered || 0) * Number(line.unitPrice || 0));
  }, 0);
});

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

function addLineAllocation(prLine) {
  // Check if line is already added
  if (form.lines.some((l) => l.prLineId === prLine.id)) {
    errorMessage.value = 'Line already allocated';
    setTimeout(() => { errorMessage.value = ''; }, 3000);
    return;
  }

  form.lines.push({
    prLineId: prLine.id,
    itemCode: prLine.itemCode,
    itemName: prLine.itemName,
    qtyOrdered: 0,
    unitPrice: prLine.estUnitPrice,
    uom: prLine.uom,
    siteCode: prLine.siteCode,
    requiredDate: '',
  });
}

function removeLineAllocation(index) {
  form.lines.splice(index, 1);
}

function updateAllocationQty(index, qty) {
  const qtyNum = Number(qty);
  const line = form.lines[index];
  
  // Find the source PR line to validate
  const prLine = availableLines.value.find((l) => l.id === line.prLineId);
  if (prLine && qtyNum > (prLine.qtyRequested - prLine.qtyAllocated)) {
    errorMessage.value = `Quantity exceeds available amount (${prLine.qtyRequested - prLine.qtyAllocated})`;
    setTimeout(() => { errorMessage.value = ''; }, 3000);
    return;
  }

  form.lines[index].qtyOrdered = qtyNum;
}

function handleSubmit() {
  errorMessage.value = '';

  // Validation
  if (!form.vendorName || !form.vendorName.trim()) {
    errorMessage.value = 'Vendor name is required';
    return;
  }

  if (form.lines.length === 0) {
    errorMessage.value = 'At least one line must be allocated';
    return;
  }

  // Validate all lines have quantities
  if (form.lines.some((l) => !l.qtyOrdered || l.qtyOrdered <= 0)) {
    errorMessage.value = 'All lines must have quantity greater than 0';
    return;
  }

  // TODO: Submit to API
  console.log('Form submitted:', form);
}
</script>

<style scoped>
.page-header-left {
  display: flex;
  gap: 20px;
  align-items: center;
}

.back-btn {
  font-size: 24px;
  color: var(--text);
  text-decoration: none;
  cursor: pointer;
  transition: opacity 0.2s;
}

.back-btn:hover {
  opacity: 0.6;
}

.help-text {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-muted);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 16px;
}

.summary-item {
  padding: 16px;
  background: var(--bg-alt);
  border-radius: var(--radius-input);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-label {
  font-size: 12px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
}

.summary-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text);
}

.btn-group {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: var(--error);
  margin-bottom: 16px;
  padding: 12px;
  background: rgba(220, 53, 69, 0.1);
  border-radius: var(--radius-input);
}
</style>
