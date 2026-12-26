const assert = require('node:assert/strict');
const test = require('node:test');

const { appReducer, INITIAL_APP_STATE } = require('../src/context/appReducer.ts');
const { sanitizeAppData } = require('../src/services/storage.ts');
const {
  calculateOutstandingBalances,
  generateSettlementPlan,
  validateSettlement,
} = require('../src/utils/settlement.ts');

function makeGroup() {
  const members = [
    { id: 'a', name: 'You', joinedAt: 1 },
    { id: 'b', name: 'Bea', joinedAt: 1 },
    { id: 'c', name: 'Chen', joinedAt: 1 },
  ];
  return {
    id: 'g1',
    name: 'Test group',
    members,
    expenses: [
      { id: 'e1', title: 'Dinner', amount: 10001, payerId: 'a', createdAt: 1, updatedAt: 1 },
    ],
    settlements: [],
    createdAt: 1,
    updatedAt: 1,
  };
}

test('equal shares preserve every paise and suggestions do not complete payments', () => {
  const group = makeGroup();
  const before = structuredClone(group);
  const balances = calculateOutstandingBalances(group.members, group.expenses, group.settlements);
  const plan = generateSettlementPlan(group);

  assert.equal(balances.outstandingBalances.a, 6667);
  assert.equal(balances.outstandingBalances.b, -3334);
  assert.equal(balances.outstandingBalances.c, -3333);
  assert.equal(plan.reduce((sum, item) => sum + item.amount, 0), 6667);
  assert.deepEqual(group, before);
  assert.equal(group.settlements.length, 0);
  assert.equal(validateSettlement(group, plan[0].fromMemberId, plan[0].toMemberId, plan[0].amount).ok, true);
});

test('invalid, self, fractional, and stale payments are rejected', () => {
  const group = makeGroup();
  assert.equal(validateSettlement(null, 'b', 'a', 1).ok, false);
  assert.equal(validateSettlement(group, 'a', 'a', 1).ok, false);
  assert.equal(validateSettlement(group, 'b', 'a', 1.5).ok, false);
  assert.equal(validateSettlement(group, 'missing', 'a', 1).ok, false);
  assert.equal(validateSettlement(group, 'b', 'a', 1).ok, false);
});

test('reducer rejects a duplicate stale confirmation and keeps only completed records', () => {
  const group = makeGroup();
  const suggestion = generateSettlementPlan(group)[0];
  const settlement = {
    id: 'settlement-1',
    fromMemberId: suggestion.fromMemberId,
    toMemberId: suggestion.toMemberId,
    amount: suggestion.amount,
    createdAt: 2,
  };
  const initial = {
    ...INITIAL_APP_STATE,
    groups: [group],
    activeGroupId: group.id,
    isLoading: false,
    hasHydrated: true,
  };
  const action = {
    type: 'ADD_SETTLEMENT',
    payload: { groupId: group.id, settlement, updatedAt: 2 },
  };

  const once = appReducer(initial, action);
  const twice = appReducer(once, {
    ...action,
    payload: { ...action.payload, settlement: { ...settlement, id: 'settlement-2' } },
  });
  assert.equal(once.groups[0].settlements.length, 1);
  assert.equal(twice.groups[0].settlements.length, 1);
  assert.notDeepEqual(generateSettlementPlan(once.groups[0]), generateSettlementPlan(group));

  const undone = appReducer(once, {
    type: 'DELETE_SETTLEMENT',
    payload: { groupId: group.id, settlementId: settlement.id, updatedAt: 3 },
  });
  assert.deepEqual(undone.groups[0].settlements, []);
  assert.deepEqual(generateSettlementPlan(undone.groups[0]), generateSettlementPlan(group));
});

test('legacy storage loads without settlements and invalid or duplicate records are discarded', () => {
  const group = makeGroup();
  const valid = {
    id: 'saved-1',
    fromMemberId: 'b',
    toMemberId: 'a',
    amount: 100,
    createdAt: 2,
  };
  const legacy = sanitizeAppData({
    version: 1,
    activeGroupId: group.id,
    groups: [{ ...group, settlements: undefined }],
  });
  const migrated = sanitizeAppData({
    version: 1,
    activeGroupId: group.id,
    groups: [{
      ...group,
      settlements: [valid, valid, { ...valid, id: 'fractional', amount: 1.25 }],
    }],
  });

  assert.deepEqual(legacy.groups[0].settlements, []);
  assert.deepEqual(migrated.groups[0].settlements, [{ ...valid, note: undefined }]);
});
