<template>
  <div class="card-panel">
    <div class="table-header">
      <p class="form-section-title">Approved PR Lines</p>
      <button type="button" class="refresh-btn" :disabled="loading" @click="emit('refresh-lines')">
        {{ loading ? 'Refreshing...' : 'Refresh Open Lines' }}
      </button>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Select</th>
            <th>PR No</th>
            <th>PR Line</th>
            <th>Item Code</th>
            <th>Item Name</th>
            <th>UOM</th>
            <th>Requested QTY</th>
            <th>Allocated QTY</th>
            <th>Remaining QTY</th>
            <th>Order QTY</th>
            <th>Delivery Address</th>
            <th>Delivery Date</th>
            <th>Unit Price</th>
            <th>Line Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in lines" :key="line.id">
            <td>
              <input
                type="checkbox"
                :checked="selectedLineIds.includes(line.id)"
                @change="onToggle(line.id, $event.target.checked)"
              />
            </td>
            <td>{{ line.prNumber }}</td>
            <td>{{ line.lineNo }}</td>
            <td>{{ line.itemCode }}</td>
            <td>{{ line.itemName }}</td>
            <td>{{ line.uom }}</td>
            <td>{{ line.qtyRequested }}</td>
            <td>{{ line.qtyAllocated }}</td>
            <td>{{ line.qtyRequested - line.qtyAllocated }}</td>
            <td>
              <input
                class="cell-input"
                type="number"
                min="0"
                :value="line.orderQty"
                :disabled="!selectedLineIds.includes(line.id)"
                @input="onFieldChange(line.id, 'orderQty', $event.target.value)"
              />
            </td>
            <td>
              <input
                class="cell-input"
                type="text"
                placeholder="Type..."
                :value="line.deliveryAddress"
                :disabled="!selectedLineIds.includes(line.id)"
                @input="onFieldChange(line.id, 'deliveryAddress', $event.target.value)"
              />
            </td>
            <td>
              <input
                class="cell-input"
                type="date"
                :value="line.deliveryDate"
                :disabled="!selectedLineIds.includes(line.id)"
                @input="onFieldChange(line.id, 'deliveryDate', $event.target.value)"
              />
            </td>
            <td>
              <input
                class="cell-input"
                type="number"
                min="0"
                :value="line.unitPrice"
                :disabled="!selectedLineIds.includes(line.id)"
                @input="onFieldChange(line.id, 'unitPrice', $event.target.value)"
              />
            </td>
            <td>{{ formatNumber((Number(line.orderQty) || 0) * (Number(line.unitPrice) || 0)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  lines: {
    type: Array,
    required: true,
  },
  selectedLineIds: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['toggle-line', 'update-line-field', 'refresh-lines']);

function onToggle(lineId, checked) {
  emit('toggle-line', lineId, checked);
}

function onFieldChange(lineId, field, value) {
  emit('update-line-field', lineId, field, value);
}

function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(Number(value || 0));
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

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.form-section-title {
  font-size: 32px;
  font-weight: 600;
  color: var(--text);
  margin: 0;
}

.refresh-btn {
  border: 1px solid #f93d8d;
  background: #fff;
  color: var(--text);
  border-radius: 999px;
  padding: 8px 16px;
  font-size: 24px;
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 24px;
}

th {
  background: var(--bg-alt);
  font-weight: 600;
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

td {
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
}

.cell-input {
  width: 100%;
  min-width: 90px;
  box-sizing: border-box;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-input);
  font-size: 20px;
}

input[type='checkbox'] {
  width: 18px;
  height: 18px;
  accent-color: #f93d8d;
}
</style>
