
const test = require('node:test');
const assert = require('node:assert/strict');

const {
    getEquipmentStatus,
    canApproveBorrowing
} = require('../../server/logic');

// Test 1: Equipment with remaining stock is Available
test('Equipment should be Available when stock remains', () => {
    assert.equal(getEquipmentStatus(5, 'Available'), 'Available');
});

// Test 2: Equipment with zero stock is Unavailable
test('Equipment should be Unavailable when stock is zero', () => {
    assert.equal(getEquipmentStatus(0, 'Available'), 'Unavailable');
});

// Test 3: Maintenance status should be preserved
test('Equipment under maintenance should remain Under Maintenance', () => {
    assert.equal(
        getEquipmentStatus(5, 'Under Maintenance'),
        'Under Maintenance'
    );
});

// Test 4: Valid pending request can be approved
test('Valid borrowing request should be approved', () => {
    const request = { status: 'Pending', quantity: 2 };
    const equipment = {
        status: 'Available',
        available_quantity: 5
    };

    assert.equal(canApproveBorrowing(request, equipment), true);
});

// Test 5: Request cannot be approved with insufficient stock
test('Borrowing request should fail when stock is insufficient', () => {
    const request = { status: 'Pending', quantity: 6 };
    const equipment = {
        status: 'Available',
        available_quantity: 3
    };

    assert.equal(canApproveBorrowing(request, equipment), false);
});

// Test 6: Equipment under maintenance cannot be borrowed
test('Borrowing request should fail for equipment under maintenance', () => {
    const request = { status: 'Pending', quantity: 1 };
    const equipment = {
        status: 'Under Maintenance',
        available_quantity: 5
    };

    assert.equal(canApproveBorrowing(request, equipment), false);
});

// Test 7: Already processed requests cannot be approved
test('Rejected request cannot be approved again', () => {
    const request = { status: 'Rejected', quantity: 1 };
    const equipment = {
        status: 'Available',
        available_quantity: 5
    };

    assert.equal(canApproveBorrowing(request, equipment), false);
});
