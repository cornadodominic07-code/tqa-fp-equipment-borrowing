
# Database Design

## 1. Users Table

| Field | Data Type | Description |
|---|---|---|
| user_id | INT (PK) | Unique user identifier |
| full_name | VARCHAR(100) | User's full name |
| email | VARCHAR(100) | User's email |
| password | VARCHAR(255) | Hashed password |
| role | VARCHAR(30) | Student or Laboratory Personnel |

## 2. Equipment Table

| Field | Data Type | Description |
|---|---|---|
| equipment_id | INT (PK) | Unique equipment identifier |
| equipment_name | VARCHAR(100) | Equipment name |
| description | TEXT | Equipment details |
| quantity | INT | Available quantity |
| status | VARCHAR(30) | Equipment condition or status |

## 3. Borrowing Table

| Field | Data Type | Description |
|---|---|---|
| borrowing_id | INT (PK) | Unique borrowing identifier |
| user_id | INT (FK) | Reference to Users |
| equipment_id | INT (FK) | Reference to Equipment |
| borrow_date | DATE | Date borrowed |
| return_date | DATE | Expected return date |
| status | VARCHAR(30) | Pending, Approved, Rejected, or Returned |

## 4. Database Relationships

- One user can submit multiple borrowing requests.
- One equipment item can appear in multiple borrowing records.
- Each borrowing record belongs to one user and one equipment item.

## 5. Summary

The proposed database structure organizes user information, laboratory equipment, and borrowing transactions.
