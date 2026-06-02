import { describe, test, expect, jest } from '@jest/globals';
import {
  listRequisitions,
  getRequisitionById,
  getRequisitionOpenLines,
  createRequisition,
  submitRequisition,
  approveRequisition,
} from '../../src/services/requisition-service.js';

function mockDb(queryImpl, poolConnect = null) {
  return {
    query: jest.fn(queryImpl),
    pool: poolConnect ? { connect: jest.fn(poolConnect) } : null,
  };
}

function mockClient(queryImpl) {
  return {
    query: jest.fn(queryImpl),
    release: jest.fn(),
  };
}

describe('requisition-service – listRequisitions', () => {
  test('returns empty array when no requisitions exist', async () => {
    const db = mockDb(() => ({ rows: [] }));
    const result = await listRequisitions(db);
    expect(result).toEqual([]);
  });

  test('returns mapped header fields for single requisition', async () => {
    const db = mockDb(() => ({
      rows: [
        {
          id: 'pr-1',
          pr_number: 'PR-2026-0001',
          status: 'APPROVED',
          requester_name: 'Rina',
          department_name: 'Ops',
          title: 'Spare parts',
          notes: 'Urgent order',
          needed_by_date: '2026-06-15',
          created_at: '2026-05-01T10:00:00.000Z',
          updated_at: '2026-05-01T10:00:00.000Z',
        },
      ],
    }));

    const result = await listRequisitions(db);

    expect(db.query).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      id: 'pr-1',
      prNumber: 'PR-2026-0001',
      status: 'APPROVED',
      requesterName: 'Rina',
      departmentName: 'Ops',
      title: 'Spare parts',
      notes: 'Urgent order',
      neededByDate: '2026-06-15',
      createdAt: '2026-05-01T10:00:00.000Z',
      updatedAt: '2026-05-01T10:00:00.000Z',
    });
  });

  test('returns multiple requisitions ordered by created_at DESC', async () => {
    const db = mockDb(() => ({
      rows: [
        {
          id: 'pr-2',
          pr_number: 'PR-2026-0002',
          status: 'DRAFT',
          requester_name: 'Budi',
          department_name: 'IT',
          title: 'Computers',
          notes: null,
          needed_by_date: null,
          created_at: '2026-05-02T10:00:00.000Z',
          updated_at: '2026-05-02T10:00:00.000Z',
        },
        {
          id: 'pr-1',
          pr_number: 'PR-2026-0001',
          status: 'APPROVED',
          requester_name: 'Rina',
          department_name: 'Ops',
          title: 'Spare parts',
          notes: null,
          needed_by_date: '2026-06-15',
          created_at: '2026-05-01T10:00:00.000Z',
          updated_at: '2026-05-01T10:00:00.000Z',
        },
      ],
    }));

    const result = await listRequisitions(db);

    expect(result).toHaveLength(2);
    expect(result[0].prNumber).toBe('PR-2026-0002');
    expect(result[1].prNumber).toBe('PR-2026-0001');
  });
});

describe('requisition-service – getRequisitionById', () => {
  test('returns null when requisition not found', async () => {
    const db = mockDb(() => ({ rows: [], rowCount: 0 }));
    const result = await getRequisitionById(db, 'missing-id');
    expect(result).toBeNull();
  });

  test('returns requisition with mapped header and lines', async () => {
    let callCount = 0;
    const db = mockDb(() => {
      callCount += 1;
      if (callCount === 1) {
        return {
          rows: [
            {
              id: 'pr-1',
              pr_number: 'PR-2026-0001',
              status: 'APPROVED',
              requester_name: 'Rina',
              department_name: 'Ops',
              title: 'Spare parts',
              notes: null,
              needed_by_date: '2026-06-15',
              created_at: '2026-05-01T10:00:00.000Z',
              updated_at: '2026-05-01T10:00:00.000Z',
            },
          ],
          rowCount: 1,
        };
      }
      return {
        rows: [
          {
            id: 'l-1',
            line_no: 1,
            item_code: 'A',
            item_name: 'Item A',
            qty_requested: 10,
            qty_allocated: 7,
            qty_received: 0,
            uom: 'PCS',
            est_unit_price: 1000,
            site_code: 'JKT',
            required_date: null,
            budget_center: null,
          },
        ],
        rowCount: 1,
      };
    });

    const result = await getRequisitionById(db, 'pr-1');

    expect(result.id).toBe('pr-1');
    expect(result.prNumber).toBe('PR-2026-0001');
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].itemCode).toBe('A');
    expect(result.lines[0].qtyOpenForPo).toBe(3);
  });
});

describe('requisition-service – getRequisitionOpenLines', () => {
  test('returns null when requisition not found', async () => {
    const db = mockDb(() => ({ rows: [], rowCount: 0 }));
    const result = await getRequisitionOpenLines(db, 'missing-id');
    expect(result).toBeNull();
  });

  test('filters only lines with qtyOpenForPo greater than 0', async () => {
    let callCount = 0;
    const db = mockDb(() => {
      callCount += 1;
      if (callCount === 1) {
        return {
          rows: [{ id: 'pr-1', status: 'APPROVED', pr_number: 'PR-2026-0001' }],
          rowCount: 1,
        };
      }
      return {
        rows: [
          {
            id: 'l-1',
            line_no: 1,
            item_code: 'A',
            item_name: 'Item A',
            qty_requested: 10,
            qty_allocated: 7,
            qty_received: 0,
            uom: 'PCS',
            est_unit_price: 1000,
            site_code: 'JKT',
            required_date: null,
            budget_center: null,
          },
          {
            id: 'l-2',
            line_no: 2,
            item_code: 'B',
            item_name: 'Item B',
            qty_requested: 5,
            qty_allocated: 5,
            qty_received: 0,
            uom: 'PCS',
            est_unit_price: 2000,
            site_code: 'JKT',
            required_date: null,
            budget_center: null,
          },
        ],
        rowCount: 2,
      };
    });

    const result = await getRequisitionOpenLines(db, 'pr-1');

    expect(result.requisition.prNumber).toBe('PR-2026-0001');
    expect(result.openLines).toHaveLength(1);
    expect(result.openLines[0].id).toBe('l-1');
    expect(result.openLines[0].qtyOpenForPo).toBe(3);
  });

  test('returns empty openLines when all lines are fully allocated', async () => {
    let callCount = 0;
    const db = mockDb(() => {
      callCount += 1;
      if (callCount === 1) {
        return {
          rows: [{ id: 'pr-1', status: 'APPROVED', pr_number: 'PR-2026-0001' }],
          rowCount: 1,
        };
      }
      return {
        rows: [
          {
            id: 'l-1',
            line_no: 1,
            item_code: 'A',
            item_name: 'Item A',
            qty_requested: 10,
            qty_allocated: 10,
            qty_received: 0,
            uom: 'PCS',
            est_unit_price: 1000,
            site_code: 'JKT',
            required_date: null,
            budget_center: null,
          },
        ],
        rowCount: 1,
      };
    });

    const result = await getRequisitionOpenLines(db, 'pr-1');

    expect(result.openLines).toHaveLength(0);
  });
});

describe('requisition-service – submitRequisition', () => {
  test('returns null when requisition not found', async () => {
    const db = mockDb(() => ({ rows: [], rowCount: 0 }));
    const result = await submitRequisition(db, 'missing-id');
    expect(result).toBeNull();
  });

  test('rejects submission when not in DRAFT status', async () => {
    const db = mockDb(() => ({
      rows: [{ id: 'pr-1', status: 'SUBMITTED' }],
      rowCount: 1,
    }));

    await expect(submitRequisition(db, 'pr-1')).rejects.toMatchObject({
      message: 'Only DRAFT requisition can be submitted',
      statusCode: 422,
    });
  });

  test('successfully changes status from DRAFT to SUBMITTED', async () => {
    let callCount = 0;
    const db = mockDb(() => {
      callCount += 1;
      if (callCount === 1) {
        return {
          rows: [{ id: 'pr-1', status: 'DRAFT' }],
          rowCount: 1,
        };
      }
      if (callCount === 2) {
        return { rows: [], rowCount: 1 };
      }
      return {
        rows: [
          {
            id: 'pr-1',
            pr_number: 'PR-2026-0001',
            status: 'SUBMITTED',
            requester_name: 'Rina',
            department_name: 'Ops',
            title: 'Spare parts',
            notes: null,
            needed_by_date: '2026-06-15',
            created_at: '2026-05-01T10:00:00.000Z',
            updated_at: '2026-05-01T10:00:00.000Z',
          },
        ],
        rowCount: 1,
      };
    });

    const result = await submitRequisition(db, 'pr-1');

    expect(result.status).toBe('SUBMITTED');
  });
});

describe('requisition-service – approveRequisition', () => {
  test('returns null when requisition not found', async () => {
    const db = mockDb(() => ({ rows: [], rowCount: 0 }));
    const result = await approveRequisition(db, 'missing-id');
    expect(result).toBeNull();
  });

  test('rejects approval when not in SUBMITTED status', async () => {
    const db = mockDb(() => ({
      rows: [{ id: 'pr-1', status: 'DRAFT' }],
      rowCount: 1,
    }));

    await expect(approveRequisition(db, 'pr-1')).rejects.toMatchObject({
      message: 'Only SUBMITTED requisition can be approved',
      statusCode: 422,
    });
  });

  test('successfully changes status from SUBMITTED to APPROVED', async () => {
    let callCount = 0;
    const db = mockDb(() => {
      callCount += 1;
      if (callCount === 1) {
        return {
          rows: [{ id: 'pr-1', status: 'SUBMITTED' }],
          rowCount: 1,
        };
      }
      if (callCount === 2) {
        return { rows: [], rowCount: 1 };
      }
      return {
        rows: [
          {
            id: 'pr-1',
            pr_number: 'PR-2026-0001',
            status: 'APPROVED',
            requester_name: 'Rina',
            department_name: 'Ops',
            title: 'Spare parts',
            notes: null,
            needed_by_date: '2026-06-15',
            created_at: '2026-05-01T10:00:00.000Z',
            updated_at: '2026-05-01T10:00:00.000Z',
          },
        ],
        rowCount: 1,
      };
    });

    const result = await approveRequisition(db, 'pr-1');

    expect(result.status).toBe('APPROVED');
  });
});