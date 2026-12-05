
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'equipment.db'));

db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL
            CHECK(role IN ('Student', 'Personnel'))
    );

    CREATE TABLE IF NOT EXISTS equipment (
        equipment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        equipment_name VARCHAR(100) NOT NULL,
        description TEXT,
        quantity INTEGER NOT NULL CHECK(quantity >= 0),
        available_quantity INTEGER NOT NULL CHECK(available_quantity >= 0),
        status VARCHAR(30) NOT NULL
            CHECK(status IN ('Available', 'Unavailable', 'Under Maintenance'))
    );

    CREATE TABLE IF NOT EXISTS borrowing (
        borrowing_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        equipment_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK(quantity > 0),
        borrow_date DATE,
        return_date DATE NOT NULL,
        purpose TEXT NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Pending'
            CHECK(status IN ('Pending', 'Approved', 'Rejected', 'Returned', 'Overdue')),
        FOREIGN KEY(user_id) REFERENCES users(user_id),
        FOREIGN KEY(equipment_id) REFERENCES equipment(equipment_id)
    );
`);

// Add purpose to an existing database if it is missing
const columns = db.prepare("PRAGMA table_info(borrowing)").all();

if (!columns.some(column => column.name === 'purpose')) {
    db.exec("ALTER TABLE borrowing ADD COLUMN purpose TEXT NOT NULL DEFAULT ''");
}

module.exports = db;
