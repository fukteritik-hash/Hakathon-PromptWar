/**
 * Realistic Sample Data Presets
 * Includes mixed noisy logs, customer tickets, Indian PANs, Verhoeff Aadhaar IDs,
 * Luhn credit cards, AND deliberate decoy 16-digit order numbers + invalid Aadhaar checksums.
 */

export const SAMPLE_PRESETS = [
  {
    id: 'noisy-telemetry-log',
    name: 'Production Incident & Support Log (Noisy Mixed)',
    description: 'Realistic telemetry logs, support escalation tickets, valid/invalid PII and decoy IDs',
    data: `[2026-11-27T10:14:22.108Z] [AUTH_GATEWAY] INFO: User session authenticated from IP 192.168.1.104 (X-Forwarded-For: 2001:0db8:85a3:0000:0000:8a2e:0370:7334).
Customer contact: john.doe@cybercorp.io initiated payment retry workflow.
Account Manager: sarah.connor@acme-defense.gov (Phone: +1 (415) 555-2671).

======================= TICKET ESCALATION #INC-89211 =======================
Customer Name: Rohan Deshmukh
Email: rohan.deshmukh@fintechhub.in
Contact: +91 98201 54321
PAN Registered: ABCDE1234F (Tax Category: Individual / Person)
Aadhaar ID (Verified UIDAI): 2345 6789 0124

Payment Authorization Failed:
- Attempted Card: 4242-4242-4242-4242 (Visa Corporate, Luhn: PASSED)
- Secondary RuPay Card: 6071 2345 6789 0120 (RuPay Platinum, Luhn: PASSED)
- Gateway Internal Reference / Order UUID: 9876-5432-1098-7654 (NOTE: 16-digit order identifier, Non-Luhn Decoy)
- Shipping Tracking Number: 4111 2222 3333 4443 (Carrier 16-digit barcode, Non-Luhn Decoy)

Customer Notes:
"Hi support, my Aadhaar card 2345 6789 0124 was rejected during KYC verification yesterday. 
The clerk mistakenly entered 2345 6789 0120 (which is an INVALID Aadhaar with a corrupted Verhoeff checksum).
Please reach out to me at rohan.deshmukh@fintechhub.in or call on +91 98201 54321 ASAP."

======================= BACKEND AUDIT TRACE =======================
Audit ID: SEC-7729104
DB Node: 10.0.4.15
Secondary Email: john.doe@cybercorp.io
Supervisor Mobile: 098765 43210
Corporate PAN: AAACA9988C (Tax Category: Company)`,
  },
  {
    id: 'fintech-kyc-batch',
    name: 'Fintech KYC & Banking Verification Dossier',
    description: 'Indian KYC records, multiple PAN entity classifications, valid Verhoeff Aadhaar & decoy entries',
    data: `### BANKING ONBOARDING DOSSIER - BATCH #KYC-IN-2026-44

APPLICANT 1:
- Full Legal Name: Priya Ananthakrishnan
- Primary Email: priya.ananth@cloudpay.co.in
- Work Phone: +91-9123456789
- Personal PAN: BLRPB9876C (Individual Person)
- Aadhaar UID: 3675 9834 1257 (UIDAI Verhoeff Checksum: VALID)
- Credit Line Card: 5105 1051 0510 5100 (Mastercard World, Luhn: VALID)
- KYC Document Serial: 8847-1920-4491-0021 (Internal 16-digit document vault number, Luhn: INVALID)

APPLICANT 2:
- Business Legal Name: Apex Logistics LLP
- Corporate Entity PAN: AAAPF5544L (Partnership Firm / LLP)
- Managing Partner Email: vikram.malhotra@apexlogistics.in
- Office Direct Line: +91 98450 12345
- Registered Aadhaar: 8912 3456 7891 (UIDAI Verhoeff Checksum: VALID)
- Business Corporate Card: 3782 822463 10005 (American Express Corporate, Luhn: VALID)
- Rejected Test Aadhaar in Form: 5489 1234 5671 (Failed Verhoeff check, User typed random 12 digits)

COMMUNICATION LOG:
Notice dispatched to vikram.malhotra@apexlogistics.in and copied to priya.ananth@cloudpay.co.in.
API Gateway accessed from IP 172.16.254.1 for batch sync.`,
  },
  {
    id: 'csv-customer-orders',
    name: 'E-Commerce Transactions (CSV Structured Format)',
    description: 'Raw CSV dataset with customers, cards, tracking IDs, IPs, and Aadhaar/PAN fields',
    data: `transaction_id,timestamp,customer_name,email,phone,pan_number,aadhaar_number,credit_card,tracking_id,client_ip
TXN_1001,2026-11-27T08:12:00Z,Aditya Verma,aditya.verma@delhishop.in,+91 97110 99887,DFGPD1122K,4123 8945 6714,4242 4242 4242 4242,9901-2284-5510-7733,192.168.10.45
TXN_1002,2026-11-27T08:15:32Z,Meera Sen,meera.sen@globalretail.com,+91 99887 66554,AAAPM3344J,6789 1234 5606,5105 1051 0510 5100,8833-4411-9922-0012,10.200.12.8
TXN_1003,2026-11-27T08:19:14Z,Aditya Verma,aditya.verma@delhishop.in,+91 97110 99887,DFGPD1122K,4123 8945 6714,6071 2345 6789 0120,7744-1122-3344-5566,192.168.10.45
TXN_1004,2026-11-27T08:24:50Z,David Miller,david.m@securisys.co.uk,+44 20 7946 0912,ZZZZZ9999Z,2345 6789 0120,4111 1111 1111 1112,6655-4433-2211-0099,172.20.100.5`,
  },
];
