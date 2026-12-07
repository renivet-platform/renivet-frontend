# Local W1–W3 demo

Run the frontend against the disposable backend started by Engineering OS
`start-w1-w3-demo.ps1`. Set the frontend API origin to the local backend and
keep `RAZORPAY_MODE=mock`, `DELHIVERY_MODE=mock` and
`COMMERCE_WORKER_ENABLED=false` for the demo.

The demo uses real API responses and persisted synthetic data; this document
does not add a client-side authorization or pricing bypass. Authenticate with
the local OTP/test provider using the synthetic accounts listed in the
Engineering OS demo-readiness runbook. Never point the browser at staging or
production when using demo data.

Recommended smoke paths:

1. Customer: home/search → published PDP → bag/Buy Now → quote → COD/mock prepaid → orders → receipt/cancellation.
2. Brand operator: own-brand orders and suborder detail; verify sibling-brand denial.
3. Super-admin/operations: catalogue/QC/publication and order/payment/journal views.
