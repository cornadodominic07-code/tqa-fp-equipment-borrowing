
# Use Case Diagram

```mermaid
flowchart LR
    Student([Student])
    Personnel([Laboratory Personnel])

    subgraph System["Laboratory Equipment Borrowing and Monitoring System"]
        UC1([View Equipment])
        UC2([Check Availability])
        UC3([Submit Borrowing Request])
        UC4([View Borrowing Requests])
        UC5([Approve or Reject Request])
        UC6([Monitor Equipment Returns])
    end

    Student --- UC1
    Student --- UC2
    Student --- UC3

    Personnel --- UC4
    Personnel --- UC5
    Personnel --- UC6
```
