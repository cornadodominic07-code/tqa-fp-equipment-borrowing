# Database Design
## Laboratory Equipment Borrowing and Monitoring System

The system will use three main tables: Users, Equipment, and Borrowing.

### 1. Users Table

| Field | Data Type | Validation Rules |
|---|---|---|
| user_id | INTEGER | Primary key; required; unique; auto-increment |
| full_name | VARCHAR(100) | Required; maximum 100 characters |
| email | VARCHAR(100) | Required; valid email format; unique |
| password | VARCHAR(255) | Required; minimum 8 characters; store hashed password |
| role | VARCHAR(20) | Required; must be Student or Personnel |

### 2. Equipment Table

| Field | Data Type | Validation Rules |
|---|---|---|
| equipment_id | INTEGER | Primary key; required; unique; auto-increment |
| equipment_name | VARCHAR(100) | Required; maximum 100 characters |
| description | TEXT | Optional; maximum 500 characters |
| quantity | INTEGER | Required; must be 0 or greater |
| status | VARCHAR(20) | Required; must be Available, Unavailable, or Under Maintenance |

### 3. Borrowing Table

| Field | Data Type | Validation Rules |
|---|---|---|
| borrowing_id | INTEGER | Primary key; required; unique; auto-increment |
| user_id | INTEGER | Required; foreign key referencing Users |
| equipment_id | INTEGER | Required; foreign key referencing Equipment |
| borrow_date | DATE | Required; valid date |
| return_date | DATE | Required; must be later than borrow_date |
| status | VARCHAR(20) | Required; must be Pending, Approved, Rejected, Returned, or Overdue |

### Relationships

- One user can submit multiple borrowing requests.
- One equipment item can appear in multiple borrowing records.
- Each borrowing record belongs to one user and one equipment item.

### Summary

The database design organizes user information, laboratory equipment records, and borrowing transactions. Data types and validation rules help ensure accurate records and provide a basis for positive, negative, and boundary testing.
