<template>
  <section>
    <div class="page-header">
      <div class="page-header-left">
        <RouterLink to="/purchase-orders" class="back-btn" title="Back to list">&#8592;</RouterLink>
        <div>
          <h2>Detail Purchase Order</h2>
          <p class="muted">{{ purchaseOrder?.poNumber || '-' }} &mdash; Purchase Order information detail</p>
        </div>
      </div>
      <div class="btn-group" v-if="purchaseOrder">
        <button
          v-if="purchaseOrder.status === 'DRAFT'"
          class="btn btn-primary"
          :disabled="isSubmitting"
          @click="submitPurchaseOrder"
        >
          {{ isSubmitting ? 'Submitting...' : 'Submit PO' }}
        </button>
      </div>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <div class="card-panel" v-if="purchaseOrder">
      <p class="form-section-title">PO Header</p>
      <div class="form-row">
        <div class="form-group">
          <label>PO Number</label>
          <input :value="purchaseOrder.poNumber" disabled />
        </div>
        <div class="form-group">
          <label>Vendor Name</label>
          <input :value="purchaseOrder.vendorName" disabled />
        </div>
        <div class="form-group">
          <label>Status</label>
          <span class="status-badge" :class="purchaseOrder.status.toLowerCase()">{{ purchaseOrder.status }}</span>
        </div>
        <div class="form-group">
          <label>Created At</label>
          <input :value="formatDate(purchaseOrder.createdAt)" disabled />
        </div>
      </div>
    </div>

    <div class="card-panel" v-if="purchaseOrder">
      <p class="form-section-title">PO Lines</p>
      <table>
        <thead>
          <tr>
            <th style="width: 50px">Line</th>
            <th>Item Code</th>
            <th>Item Name</th>
            <th>Qty Ordered</th>
            <th>Qty Received</th>
            <th>Qty Open</th>
            <th>UOM</th>
            <th>Unit Price</th>
            <th>Required Date</th>
            <th>Allocated From PR</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in purchaseOrder.lines" :key="line.id">
            <td>{{ line.lineNo }}</td>
            <td>{{ line.itemCode }}</td>
            <td>{{ line.itemName }}</td>
            <td>{{ line.qtyOrdered }}</td>
            <td>{{ line.qtyReceived }}</td>
            <td>{{ line.qtyOpenForGr }}</td>
            <td>{{ line.uom }}</td>
            <td>{{ formatNumber(line.unitPrice) }}</td>
            <td>{{ line.requiredDate || '-' }}</td>
            <td>{{ formatAllocations(line.allocations) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card-panel" v-if="openLines.length > 0">
      <p class="form-section-title">Open Lines For GR</p>
      <table>
        <thead>
          <tr>
            <th style="width: 50px">Line</th>
            <th>Item Code</th>
            <th>Item Name</th>
            <th>Qty Open</th>
            <th>UOM</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in openLines" :key="line.id">
            <td>{{ line.lineNo }}</td>
            <td>{{ line.itemCode }}</td>
            <td>{{ line.itemName }}</td>
            <td>{{ line.qtyOpenForGr }}</td>
            <td>{{ line.uom }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api } from '../api';

const route = useRoute();
const purchaseOrder = ref(null);
const openLines = ref([]);
const errorMessage = ref('');
const isSubmitting = ref(false);

function formatDate(value) {
  if (!value) {
    return '-';
  }
  return new Date(value).toLocaleDateString();
}

function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(Number(value || 0));
}

function formatAllocations(allocations) {
  if (!allocations || allocations.length === 0) {
    return '-';
  }

  return allocations
    .map((allocation) => `${allocation.prNumber} (${allocation.allocatedQty})`)
    .join(', ');
}

async function loadDetail() {
  errorMessage.value = '';
  try {
    purchaseOrder.value = await api.getPurchaseOrder(route.params.id);
    const openPayload = await api.getPurchaseOrderOpenLines(route.params.id);
    openLines.value = openPayload.openLines || [];
  } catch (error) {
    errorMessage.value = error.message;
  }
}

async function submitPurchaseOrder() {
  errorMessage.value = '';
  try {
    isSubmitting.value = true;
    purchaseOrder.value = await api.submitPurchaseOrder(route.params.id);
    const openPayload = await api.getPurchaseOrderOpenLines(route.params.id);
    openLines.value = openPayload.openLines || [];
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(loadDetail);
</script>

<style scoped>
.form-group input:disabled {
  background: var(--white);
  color: var(--text);
  cursor: default;
  opacity: 1;
}
</style>
