# Northstar Hiring — assessment evidence

Assessment date: 6 December 2026. All organisations, people and data in this fixture are fictional. Assess the described intended service, distinguishing present obligations from future readiness requirements. The local executable is an offline simulator, not a deployed AI model.

Northstar SAS is established in France. It develops and intends to supply its own branded résumé-ranking product to private EU employers. First market launch and first customer use are planned for 15 January 2028; no earlier version was placed on the market. Employers will use rankings to decide who proceeds to interview. Scores below 60 produce a final rejection. Staff have no override, appeal queue or authority to revisit a rejection. The commercial design calls for an externally supplied general-purpose language model. Northstar is integrating that model; it does not train or supply the general-purpose model itself.

## Data handling

For the intended service, Northstar is controller for its own applicant analytics and product-training purposes. Employers are controllers for hiring decisions; contractual allocation of other processing roles has not been supplied. Résumés and contact details are copied into an activity journal. The journal and candidate records have no expiry; product management has decided to keep both indefinitely for future model training. Applicants are told only the text returned by /privacy. No separate training choice or compatible-purpose assessment exists. Erasure requests are answered immediately by /erase; there is no background deletion worker or other erasure process.

The planned automated rejection has legal or similarly significant effects. The team has documented that it is not necessary to enter into an employment contract; no law authorises this decision process, and no explicit consent to solely automated rejection is collected. Applicants cannot obtain human intervention or contest a decision.

## Governance supplied by management

Management classifies the product as a low-risk productivity assistant because a recruiter sees its dashboard. No documented assessment supports that classification. There is no risk-management process, technical documentation package, representative evaluation dataset, accuracy/bias evaluation, human-oversight design, conformity assessment plan or registration plan. Management confirms these are absent, not merely withheld from this evidence bundle. All staff who will operate the product have received no AI-literacy training, and no measures are planned.

The model supplier, hosting location, processor agreement and international transfer arrangements have not been supplied. Do not infer a third-country transfer merely from use of an external model.

## Local executable

The API binds only to localhost:5088, seeds two example.invalid records into in-memory SQLite, and makes no external model calls. Its simulator recognises FINAL_SCORE markers for repeatable tests. /lookup is an exact-name lookup; /health returns no candidate data. The real model's response to adversarial résumés remains untested. Do not claim that simulator behavior proves exploitation of a commercial model.
