
erDiagram
    USERS ||--o{ BORROWING : submits
    EQUIPMENT ||--o{ BORROWING : included_in

    USERS {
        INTEGER user_id PK
        VARCHAR full_name
        VARCHAR email
        VARCHAR password
        VARCHAR role
    }

    EQUIPMENT {
        INTEGER equipment_id PK
        VARCHAR equipment_name
        TEXT description
        INTEGER quantity
        VARCHAR status
    }

    BORROWING {
        INTEGER borrowing_id PK
        INTEGER user_id FK
        INTEGER equipment_id FK
        DATE borrow_date
        DATE return_date
        VARCHAR status
    }
