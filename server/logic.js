
function getEquipmentStatus(availableQuantity, currentStatus) {
    if (currentStatus === 'Under Maintenance') {
        return 'Under Maintenance';
    }

    return availableQuantity <= 0 ? 'Unavailable' : 'Available';
}

function canApproveBorrowing(request, equipment) {
    if (!request || request.status !== 'Pending') {
        return false;
    }

    if (!equipment || equipment.status === 'Under Maintenance') {
        return false;
    }

    return (
        Number.isInteger(request.quantity) &&
        request.quantity > 0 &&
        equipment.available_quantity >= request.quantity
    );
}

module.exports = {
    getEquipmentStatus,
    canApproveBorrowing
};
