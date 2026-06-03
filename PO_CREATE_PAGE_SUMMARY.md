# Purchase Order Create Page - Component Structure

## Overview
Vue 3 Purchase Order (PO) Create page with reusable components for form management and line allocation. The page allows users to create POs by selecting available PR lines and allocating quantities to vendors..

## Files Created

### Main Page Component
- **`PurchaseOrderCreatePage.vue`** - Main form page (160 lines)
  - Uses composition API with reactive form state
  - Manages vendor information and line allocations
  - Validates over-allocation against available PR quantities
  - Calculates totals and summary statistics
  - Mock data included for available PR lines

### Reusable Components
- **`FormHeader.vue`** - Vendor information input (50 lines)
  - Simple header form component
  - Uses v-model for two-way binding
  - Vendor name input field
  - Reusable and independent

- **`LineAllocationTable.vue`** - Line selection and allocation (150 lines)
  - Two-table layout: Allocated lines + Available PR lines
  - Add/remove line allocations via buttons
  - Edit quantity for allocated lines
  - Real-time quantity validation against available amounts
  - Color-coded rows for visual distinction
  - Delete icon buttons for line removal

### Tests
- **`PurchaseOrderCreatePage.spec.js`** - 18 comprehensive tests
  - Component rendering and structure
  - Line allocation operations (add, remove, update)
  - Validation logic (vendor, lines, quantities)
  - Total calculations (qty, value)
  - Summary card display
  - Form submission validation
  - 100% test coverage with vitest

### Router & API Updates
- Updated `router/index.js` - Added route for `/purchase-orders/new`
- Updated `api.js` - Added PO API method stubs:
  - `listPurchaseOrders()`
  - `createPurchaseOrder(payload)`
  - `getPurchaseOrder(id)`
  - `submitPurchaseOrder(id)`
  - `getPurchaseOrderOpenLines(id)`

## Component API

### PurchaseOrderCreatePage Props & Events
```javascript
// Form structure
form = {
  vendorName: '',        // Vendor name (string)
  lines: [               // Array of allocated lines
    {
      prLineId: '',      // Source PR line ID
      itemCode: '',      // Item code
      itemName: '',      // Item name
      qtyOrdered: 0,     // Quantity to allocate (number)
      unitPrice: 0,      // Price from PR line
      uom: '',           // Unit of measure
      siteCode: '',      // Site/warehouse code
      requiredDate: ''   // Optional required date
    }
  ]
}

// Computed values
totalAllocatedQty    // Sum of all qtyOrdered
totalEstimatedValue  // Sum of (qtyOrdered * unitPrice)
```

### FormHeader Props
- `modelValue` (Object) - Form object with vendorName property
- Emits: `update:modelValue`

### LineAllocationTable Props
- `lines` (Array) - Available PR lines to allocate from
- `allocations` (Array) - Currently allocated lines
- Emits:
  - `add-line(prLine)` - When adding a line
  - `remove-line(index)` - When removing a line
  - `update-qty(index, quantity)` - When updating quantity

## Key Features

✅ **Over-allocation Prevention**
- Validates that allocated quantity doesn't exceed PR line's remaining quantity
- Formula: `prLine.qtyRequested - prLine.qtyAllocated`

✅ **Real-time Validation**
- Vendor name required
- At least one line must be allocated
- All lines must have quantity > 0
- No duplicate line allocations

✅ **Summary Statistics**
- Total allocated lines count
- Total quantity across all lines
- Total estimated value (qty × unit price)

✅ **Clean UI**
- Two-table design: allocated lines above, available lines below
- Color-coded rows (green for allocated, blue for available)
- Currency formatting (IDR)
- Disabled button state when no lines allocated

✅ **Simple Architecture**
- No API calls yet (ready for integration)
- Mock data for development/testing
- Composition API with reactive state
- Reusable components with clear responsibilities

## Usage Example

```vue
<template>
  <PurchaseOrderCreatePage />
</template>

<script setup>
import PurchaseOrderCreatePage from '@/pages/PurchaseOrderCreatePage.vue';
</script>
```

## Integration Points

### To Enable API Integration:
1. Replace mock `mockOpenLines` in PurchaseOrderCreatePage with API call
2. Call `api.createPurchaseOrder(form)` on submit
3. Redirect to `/purchase-orders/:id` on success

### Example Integration Pattern:
```javascript
// Load available PR lines on mount
onMounted(async () => {
  try {
    const data = await api.getRequisitionOpenLines(requisitionId);
    availableLines.value = data.openLines;
  } catch (error) {
    errorMessage.value = error.message;
  }
});

// Handle form submission
async function handleSubmit() {
  try {
    const created = await api.createPurchaseOrder(form);
    await router.push(`/purchase-orders/${created.id}`);
  } catch (error) {
    errorMessage.value = error.message;
  }
}
```

## Test Results
✅ **70 tests passing** (all test files)
- PurchaseOrderCreatePage: 18 tests
- RequisitionListPage: 9 tests
- RequisitionDetailPage: 12 tests
- RequisitionCreatePage: 18 tests
- DashboardPage: 13 tests

## Next Steps
1. Implement backend API endpoints for PO operations
2. Connect form submission to `api.createPurchaseOrder()`
3. Add dynamic PR line loading from API
4. Implement PurchaseOrderDetailPage for viewing/managing POs
5. Add PurchaseOrderListPage component
