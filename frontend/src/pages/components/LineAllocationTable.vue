<template>
  <div class="card-panel">
    <table>
      <thead>
        <tr>
          <th style="width: 80px">PR No</th>
          <th style="width: 60px">Line</th>
          <th>Item Code</th>
          <th>Item Name</th>
          <th style="width: 90px">Available</th>
          <th style="width: 90px">UOM</th>
          <th style="width: 120px">Unit Price</th>
          <th style="width: 90px">Site</th>
          <th style="width: 100px">Qty Order</th>
          <th style="width: 60px">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(line, index) in allocations" :key="`alloc-${index}`" class="allocated-row">
          <td class="pr-number">{{ line.prNumber }}</td>
          <td>{{ line.lineNo }}</td>
          <td>{{ line.itemCode }}</td>
          <td>{{ line.itemName }}</td>
          <td class="available-qty">
            {{ getRemainingQty(line.prLineId) }} {{ line.uom }}
          </td>
          <td>{{ line.uom }}</td>
          <td class="unit-price">{{ formatCurrency(line.unitPrice) }}</td>
          <td>{{ line.siteCode }}</td>
          <td>
            <input
              type="number"
              :value="line.qtyOrdered"
              min="0"
              step="0.01"
              placeholder="0"
              @input="(e) => $emit('update-qty', index, e.target.value)"
            />
          </td>
          <td style="text-align: center">
            <button
              type="button"
              class="btn-danger-icon"
              @click="$emit('remove-line', index)"
              title="Remove"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M5.5 1.5h5M2 3.5h12M3.5 3.5l.75 9.5a1.5 1.5 0 0 0 1.5 1.5h4.5a1.5 1.5 0 0 0 1.5-1.5l.75-9.5M6.5 6.5v4.5M9.5 6.5v4.5"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </td>
        </tr>
        <tr v-if="allocations.length === 0">
          <td colspan="10" style="text-align: center; padding: 24px; color: var(--text-muted)">
            No lines allocated. Select lines from available PR lines below.
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="lines.length > 0" class="available-lines-section">
      <p class="form-section-title">Available Lines</p>
      <table class="available-lines-table">
        <thead>
          <tr>
            <th style="width: 80px">PR No</th>
            <th style="width: 60px">Line</th>
            <th>Item Code</th>
            <th>Item Name</th>
            <th style="width: 120px">Qty Avail</th>
            <th style="width: 90px">UOM</th>
            <th style="width: 120px">Est. Unit Price</th>
            <th style="width: 80px">Site</th>
            <th style="width: 60px">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in lines" :key="line.id" class="available-row">
            <td class="pr-number">{{ line.prNumber }}</td>
            <td>{{ line.lineNo }}</td>
            <td>{{ line.itemCode }}</td>
            <td>{{ line.itemName }}</td>
            <td class="available-qty">
              {{ line.qtyRequested - line.qtyAllocated }}
            </td>
            <td>{{ line.uom }}</td>
            <td class="unit-price">{{ formatCurrency(line.estUnitPrice) }}</td>
            <td>{{ line.siteCode }}</td>
            <td style="text-align: center">
              <button
                type="button"
                class="btn-add-icon"
                @click="$emit('add-line', line)"
                title="Add"
                :disabled="isLineAlreadyAllocated(line.id)"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
              </button>
            </td>
          </tr>
          <tr v-if="lines.length === 0">
            <td colspan="9" style="text-align: center; padding: 24px; color: var(--text-muted)">
              No available PR lines. All lines may already be allocated.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  lines: {
    type: Array,
    required: true,
  },
  allocations: {
    type: Array,
    required: true,
  },
});

defineEmits(['add-line', 'remove-line', 'update-qty']);

const allocatedLineIds = computed(() => {
  return props.allocations.map((a) => a.prLineId);
});

function isLineAlreadyAllocated(lineId) {
  return allocatedLineIds.value.includes(lineId);
}

function getRemainingQty(prLineId) {
  const line = props.lines.find((l) => l.id === prLineId);
  if (!line) return 0;
  return line.qtyRequested - line.qtyAllocated;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}
</script>

<style scoped>
.card-panel {
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: 24px;
  margin-bottom: 16px;
}

.form-section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  margin: 24px 0 16px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-section-title:first-child {
  margin-top: 0;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

thead {
  background: var(--bg-alt);
  border-bottom: 1px solid var(--border);
}

th {
  padding: 12px 8px;
  text-align: left;
  font-weight: 600;
  color: var(--text);
  border-right: 1px solid var(--border);
}

th:last-child {
  border-right: none;
}

tbody tr {
  border-bottom: 1px solid var(--border);
  transition: background-color 0.2s;
}

tbody tr:hover {
  background-color: var(--bg-alt);
}

tbody tr.allocated-row {
  background-color: rgba(76, 175, 80, 0.05);
}

tbody tr.available-row {
  background-color: rgba(33, 150, 243, 0.05);
}

td {
  padding: 12px 8px;
  color: var(--text);
  border-right: 1px solid var(--border);
}

td:last-child {
  border-right: none;
}

.pr-number {
  font-weight: 500;
  color: var(--primary);
}

.available-qty {
  font-weight: 500;
  text-align: right;
  color: var(--success);
}

.unit-price {
  text-align: right;
  font-family: 'Courier New', monospace;
}

input[type='number'] {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-input);
  font-family: inherit;
  font-size: 13px;
  text-align: right;
}

input[type='number']:focus {
  border-color: var(--primary);
  outline: none;
}

.btn-danger-icon,
.btn-add-icon {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: var(--text-muted);
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-danger-icon:hover {
  color: var(--error);
}

.btn-add-icon:hover {
  color: var(--success);
}

.btn-add-icon:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.available-lines-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 2px solid var(--border);
}

.available-lines-table {
  font-size: 12px;
}

.available-lines-table thead {
  background: var(--bg-alt);
}
</style>
