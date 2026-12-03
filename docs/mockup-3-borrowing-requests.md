# Screen Mockup 3: Borrowing Requests

## Laboratory Equipment Borrowing and Monitoring System

### Page Title
Borrowing Requests

### Request Form

| Field | Sample Input |
|---|---|
| Student Name | Juan Dela Cruz |
| Equipment | Desktop Computer |
| Requested Quantity | 1 |
| Intended Return Date | December 10, 2026 |

### Request Status

| Request ID | Student | Equipment | Status |
|---|---|---|---|
| BR-001 | Juan Dela Cruz | Desktop Computer | Pending |
| BR-002 | Maria Santos | Projector | Approved |
| BR-003 | Pedro Reyes | Keyboard | Rejected |

### Available Actions
- Submit Borrowing Request (student)
- Approve Request (authorized personnel)
- Reject Request (authorized personnel)
- View Request Details

### Screen Layout
- Students can select equipment, enter the requested quantity, and provide an intended return date.
- The system validates the submitted information.
- Laboratory personnel can review pending requests and approve or reject them.
- The system displays the current status of each request.

### Related Requirements
- REQ-F05 – Allow students to submit borrowing requests.
- REQ-F06 – Allow laboratory personnel to approve or reject requests.
- REQ-F07 – Record borrowing and expected return dates.
- REQ-F09 – Display borrowing transaction statuses.

**Note:** Names, dates, and request records are sample data for the mockup.
+--------------------------------------------------+
| LABORATORY EQUIPMENT SYSTEM                      |
+--------------------------------------------------+
| Borrowing Requests                               |
|                                                  |
| Student Name: [________________________]         |
| Equipment:    [Select Equipment         v]       |
| Quantity:     [____]                             |
| Return Date:  [____ / ____ / ______]             |
|                                                  |
|                 [ Submit Request ]               |
|                                                  |
| Pending Requests                                 |
| +------+------------+-------------+-------------+ |
| | ID   | Student    | Equipment   | Status      | |
| +------+------------+-------------+-------------+ |
| | 001  | Juan       | Desktop PC  | Pending     | |
| | 002  | Maria      | Projector   | Approved    | |
| +------+------------+-------------+-------------+ |
|                                                  |
| [ Approve ]  [ Reject ]                          |
+--------------------------------------------------+
