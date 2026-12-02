
# Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ BORROWING : submits
    EQUIPMENT ||--o{ BORROWING : included_in

    USERS {
        INT user_id PK
        VARCHAR full_name
        VARCHAR email
        VARCHAR password
        VARCHAR role
    }

    EQUIPMENT {
        INT equipment_id PK
        VARCHAR equipment_name
        TEXT description
        INT quantity
        VARCHAR status
    }

    BORROWING {
        INT borrowing_id PK
        INT user_id FK
        INT equipment_id FK
        DATE borrow_date
        DATE return_date
        VARCHAR status
    }
```

## Relationships

1. One user can submit multiple borrowing requests.
2. One equipment item can appear in multiple borrowing records.
3. Each borrowing record belongs to one user and one equipment item.
```
