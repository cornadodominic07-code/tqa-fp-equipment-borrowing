
# System Architecture

## 1. Overview

The Laboratory Equipment Borrowing and Monitoring System is designed as a web-based application that manages laboratory equipment, borrowing requests, and equipment returns.

## 2. System Components

### User Interface
- Displays equipment information.
- Allows students to submit borrowing requests.
- Allows laboratory personnel to manage requests.

### Application Logic
- Processes borrowing requests.
- Validates equipment availability.
- Updates borrowing and return statuses.

### Database
- Stores equipment records.
- Stores user information.
- Stores borrowing and return transactions.

## 3. Architecture Diagram

```mermaid
flowchart TD
    A[Students and Laboratory Personnel]
    B[Web User Interface]
    C[Application Logic]
    D[(Database)]

    A --> B
    B --> C
    C --> D
    D --> C
    C --> B
    B --> A
```

## 4. Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: To be finalized
- Database: To be finalized

## 5. Summary

The proposed architecture separates the user interface, application logic, and database to support organized system development and maintenance.
