<template>
  <div class="card-panel">
    <p class="form-section-title">PO Header</p>

    <div class="form-row four-columns">
      <div class="form-group">
        <label>Vendor</label>
        <input v-model="modelValue.vendorName" placeholder="Type..." />
      </div>

      <div class="form-group">
        <label>Needed By Date</label>
        <input v-model="modelValue.neededByDate" type="date" />
      </div>

      <div class="form-group">
        <label>Currency</label>
        <input v-model="modelValue.currency" placeholder="IDR..." />
      </div>

      <div class="form-group">
        <label>Payment Terms</label>
        <input v-model="modelValue.paymentTerms" placeholder="Type..." />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Notes</label>
        <textarea v-model="modelValue.notes" rows="3" placeholder="Type..." />
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
});

defineEmits(['update:modelValue']);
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
  font-size: 28px;
  font-weight: 600;
  color: var(--text);
  margin: 0 0 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.form-row:last-child {
  margin-bottom: 0;
}

.four-columns {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 24px;
  color: var(--text-muted);
}

.form-group input,
.form-group textarea {
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-input);
  font-family: inherit;
  font-size: 24px;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: #f93d8d;
  outline: none;
}

@media (max-width: 960px) {
  .four-columns {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .four-columns {
    grid-template-columns: 1fr;
  }
}
</style>
