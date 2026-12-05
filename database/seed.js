
const db = require('./db');
const bcrypt = require('bcryptjs');

const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (full_name, email, password, role)
    VALUES (?, ?, ?, ?)
`);

const insertEquipment = db.prepare(`
    INSERT OR IGNORE INTO equipment
    (equipment_name, description, quantity, available_quantity, status)
    VALUES (?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {
    const studentPassword = bcrypt.hashSync('student123', 10);
    const personnelPassword = bcrypt.hashSync('personnel123', 10);

    insertUser.run(
        'Juan Dela Cruz',
        'student@example.com',
        studentPassword,
        'Student'
    );

    insertUser.run(
        'Laboratory Personnel',
        'personnel@example.com',
        personnelPassword,
        'Personnel'
    );

    const equipment = [
        ['Desktop Computer', 'Laboratory desktop computer', 10, 10, 'Available'],
        ['Keyboard', 'USB computer keyboard', 15, 15, 'Available'],
        ['Mouse', 'USB optical mouse', 15, 15, 'Available'],
        ['Projector', 'Multimedia projector', 2, 2, 'Available'],
        ['Monitor', 'LED computer monitor', 8, 8, 'Available'],
        ['Printer', 'Laboratory printer', 3, 3, 'Available'],
        ['Headset', 'Computer headset', 10, 10, 'Available'],
        ['Webcam', 'USB webcam', 5, 5, 'Available'],
        ['Network Cable', 'Ethernet cable', 20, 20, 'Available'],
        ['Router', 'Wireless network router', 2, 2, 'Available']
    ];

    for (const item of equipment) {
        insertEquipment.run(...item);
    }
});

seed();

console.log('Sample users and equipment inserted successfully.');
db.close();
