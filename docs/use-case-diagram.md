
flowchart LR
    Student([Student])
    Personnel([Laboratory Personnel])

    UC1([UC-01: View Equipment Availability])
    UC2([UC-02: Request Equipment Borrowing])
    UC3([UC-03: Approve or Reject Borrowing Request])

    Student --- UC1
    Student --- UC2
    Personnel --- UC3
