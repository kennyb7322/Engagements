# Principal Enterprise & OT/IT Solution Architect — Reference Architecture

**Utilities, Oil & Gas & Industrial** · prepared by Kenneth P. Barnes (UCS Solutions) · December 2026

How I would design, govern and scale the architecture that connects plant and grid operations to enterprise systems, cloud platforms and industrial cybersecurity — without weakening Purdue Model boundaries, 24x7 availability, safety or regulatory compliance.

> This is a reference design. Names, volumes and risk figures are illustrative; no client data is used. Standards references follow the public NERC CIP, ISA/IEC 62443, NIST SP 800-82 Rev. 3, NIST CSF 2.0 and FAIR documentation. Confirm versions and applicability for each site and registered entity.

## Contents

1. [Reference architecture by Purdue level](#1-reference-architecture-by-purdue-level)
2. [Operational data path: historian to cloud](#2-operational-data-path-historian-to-cloud)
3. [Industrial cybersecurity control mapping](#3-industrial-cybersecurity-control-mapping)
4. [Grid modernization and asset performance management](#4-grid-modernization-and-asset-performance-management)
5. [Predictive maintenance flow](#5-predictive-maintenance-flow)
6. [Oil and gas operations](#6-oil-and-gas-operations)
7. [Integration and "run-as-one" workflows](#7-integration-and-run-as-one-workflows)
8. [Architecture governance and sample ADRs](#8-architecture-governance-and-sample-adrs)
9. [Quantitative risk with FAIR](#9-quantitative-risk-with-fair)
10. [First 90 days](#10-first-90-days)
11. [Requirements crosswalk](#11-requirements-crosswalk)
12. [Related applications on this GitHub account](#12-related-applications-on-this-github-account)

---

## 1. Reference architecture by Purdue level

The site historian at Level 3 is the single integration point between operations and the enterprise. Everything that leaves a site leaves through the Level 3.5 industrial DMZ, and no session crosses the DMZ end to end.

```mermaid
flowchart BT
  subgraph L5["Level 5 · Cloud & analytics"]
    direction LR
    IOT["IoT / telemetry ingest<br/>Event Hubs · IoT SiteWise · Pub/Sub"]
    LAKE["Lakehouse<br/>Databricks · Snowflake · Fabric"]
    APM["APM · digital twins · ML"]
    IOT --> LAKE --> APM
  end
  subgraph L4["Level 4 · Enterprise IT"]
    direction LR
    IPAAS["iPaaS & API Management<br/>Boomi · MuleSoft · Apigee · APIM"]
    EAM["EAM / ERP<br/>SAP PM/MM · IBM Maximo"]
    ITSM["ServiceNow"]
    GIS["Esri ArcGIS"]
    SIEM["SIEM / SOC<br/>Sentinel · Splunk · XSIAM"]
  end
  subgraph L35["Level 3.5 · Industrial DMZ"]
    direction LR
    REP["Historian replica<br/>PI-to-PI or unidirectional gateway"]
    PRA["Secure remote access<br/>BeyondTrust PRA · MFA · recording"]
    RELAY["Patch & AV relay · broker"]
  end
  subgraph L3["Level 3 · Site operations"]
    direction LR
    HIST["Site historian<br/>OSIsoft PI · PI AF"]
    MES["MES · alarm management"]
  end
  subgraph L2["Level 2 · Supervisory"]
    direction LR
    SCADA["SCADA HMI"]
    DCS["DCS operator stations"]
    EWS["Engineering workstations"]
  end
  subgraph L01["Levels 0–1 · Process & control"]
    direction LR
    PLC["PLC · RTU · IED"]
    SIS["Safety instrumented systems"]
    FIELD["Sensors · actuators"]
  end
  FIELD --> PLC --> SCADA
  PLC --> DCS
  SCADA -- "OPC UA" --> HIST
  DCS -- "OPC UA" --> HIST
  HIST -- "replicate outbound only" --> REP
  REP --> IPAAS
  REP --> IOT
  IPAAS --> EAM
  IPAAS --> ITSM
  IPAAS --> GIS
  PRA -. "brokered, recorded sessions" .-> EWS
  SIS ~~~ PLC
```

| Level / zone | What lives there | Integration & data flow | Controls |
|---|---|---|---|
| 0–1 Process & basic control | Sensors, actuators, PLCs, RTUs, IEDs, safety instrumented systems | Modbus, DNP3, IEC 61850, read only by Level 2 | SIS isolated; passive asset discovery; configuration baselines |
| 2 Supervisory | SCADA HMI, DCS stations, engineering workstations | OPC UA publish to Level 3 | A zone per process unit or substation; allow-listed conduits; application allow-listing |
| 3 Site operations | Historian (OSIsoft PI / PI AF), MES, alarm management | Historian is the integration point; store-and-forward | Electronic Security Perimeter; ports, services and patching; baselines |
| 3.5 Industrial DMZ | Historian replica, remote-access gateway, patch relay, broker | Unidirectional or brokered replication | Interactive remote access through an intermediate system with MFA and recording |
| 4 Enterprise IT | SAP PM/MM, IBM Maximo, ServiceNow, ArcGIS, SIEM | iPaaS and API Management | SSO, PAM, SIEM, NIST CSF 2.0 profile |
| 5 Cloud & analytics | IoT ingest, lakehouse, APM, ML | Event streaming into the lakehouse | Private endpoints, customer-managed keys, landing-zone guardrails |

## 2. Operational data path: historian to cloud

```mermaid
sequenceDiagram
  autonumber
  participant OT as SCADA / DCS (L2)
  participant H as Site historian (L3)
  participant D as DMZ replica (L3.5)
  participant B as Broker / iPaaS (L4)
  participant C as Cloud lakehouse (L5)
  participant E as SAP PM / Maximo (L4)
  OT->>H: OPC UA tag updates
  H->>H: Buffer (store-and-forward)
  H->>D: Outbound replication only
  D->>B: Publish curated tags and events
  B->>C: Telemetry stream (Event Hubs / Kafka / MQTT)
  B->>E: Notification when a threshold or rule fires
  Note over H,D: No inbound session from L4 or L5 reaches L3 or below
```

Design rules I hold to:

- **Outbound only from Level 3.** Replication, not polling. Enterprise systems read the DMZ replica, never the site historian.
- **Curate at the edge.** Tags are named against the asset hierarchy (PI AF / ISA-95) before they leave the site, so cloud and EAM share one asset identity.
- **Buffer everywhere.** Store-and-forward at the historian and at the broker so a WAN outage costs latency, not data.
- **One asset identity.** The same functional location exists in PI AF, SAP PM or Maximo, ArcGIS and ServiceNow CMDB.

## 3. Industrial cybersecurity control mapping

| Concern | Architecture control | NERC CIP | ISA/IEC 62443 | NIST SP 800-82 Rev. 3 |
|---|---|---|---|---|
| Know what is connected | Passive OT asset inventory fed from span ports and historian metadata | CIP-002 (categorization), CIP-010 (baselines) | 62443-2-1 asset inventory | Asset management |
| Separate operations from the enterprise | Zones per process unit; conduits allow-listed; Level 3.5 DMZ | CIP-005 Electronic Security Perimeter | 62443-3-2 zones and conduits; 3-3 SR 5.x | Network segmentation and DMZ |
| Control remote access | Intermediate system with MFA, approval and session recording | CIP-005 R2 interactive remote access | 62443-3-3 SR 1.13 | Remote access |
| Harden and patch | Ports and services, patch staging through the DMZ relay, application allow-listing | CIP-007 | 62443-2-3 patch management | Configuration and patch management |
| Detect and respond | OT-aware detection into the SOC; response playbooks with human approval, never automated action on safety systems | CIP-008 incident response | 62443-2-1 incident handling | Incident response |
| Recover | Tested backups of controller logic, historian and engineering projects | CIP-009 recovery plans | 62443-2-1 recovery | Contingency planning |
| Manage the supply chain | Vendor remote-access policy, firmware verification | CIP-013 | 62443-2-4 service providers | Supply chain risk |

Target security levels are set per zone from the risk assessment, not uniformly: a substation or safety zone is not scored the same as an MES reporting zone.

## 4. Grid modernization and asset performance management

| Use case | Systems | First architecture decisions |
|---|---|---|
| AMI and meter-to-cash | AMI head-end, MDM, CIS / billing, SAP | Interval-data validation, estimation and exception flows; MDM as system of record |
| DERMS and virtual power plants | DERMS, ADMS, aggregator APIs, EV charging (OCPP) | Telemetry latency budget; DER asset model in GIS; third-party APIs behind API Management with mutual TLS |
| ADMS / OMS and field response | ADMS, OMS, ArcGIS, mobile work management | Network-model sync from GIS; outage events to ServiceNow and crews; DMZ boundary for every control-room integration |
| Condition-based and predictive maintenance | PI / PI AF, IoT, digital twin, ML, SAP PM or Maximo | Alarm → analytics → notification → work order with human approval; ISO 55000 asset hierarchy |

## 5. Predictive maintenance flow

```mermaid
flowchart LR
  A["Condition signal<br/>vibration · temperature · pressure"] --> B["Historian & PI AF<br/>analysis and event frames"]
  B --> C["Model scores remaining<br/>useful life (cloud)"]
  C --> D{"Above risk<br/>threshold?"}
  D -- "no" --> B
  D -- "yes" --> E["Draft notification<br/>SAP PM / Maximo"]
  E --> F["Planner approves<br/>(human in the loop)"]
  F --> G["Work order scheduled<br/>parts reserved (SAP MM)"]
  G --> H["Crew dispatched<br/>with ArcGIS location"]
  H --> I["Completion data<br/>failure codes"]
  I --> C
```

## 6. Oil and gas operations

- **Production and pipelines.** Well and pipeline SCADA, leak detection and custody-transfer metering stay inside their zones; production data reaches accounting and the enterprise only through historian replication.
- **Pipeline security.** Controls mapped to the TSA pipeline security directives and API 1164 alongside ISA/IEC 62443 and NIST SP 800-82.
- **Maintenance and turnarounds.** One work-order identity across SAP PM or Maximo and ServiceNow; turnaround scope managed against the asset hierarchy.
- **Supply and commercial.** Fuel logistics, inventory and pricing events published as canonical events so production, supply and commercial teams work from the same numbers.

## 7. Integration and "run-as-one" workflows

```mermaid
flowchart LR
  subgraph OPS["Operations"]
    P["Production<br/>historian replica"]
    M["Maintenance<br/>SAP PM · Maximo"]
  end
  subgraph ENT["Enterprise"]
    S["Supply<br/>SAP MM · inventory"]
    CM["Commercial<br/>billing · trading"]
    SN["ServiceNow"]
  end
  BUS(["Canonical events<br/>Kafka · Event Hubs"])
  API["API Management<br/>Boomi · MuleSoft · Apigee"]
  P --> BUS
  M <--> API
  S <--> API
  CM <--> API
  SN <--> API
  API <--> BUS
  BUS --> BI["Operational KPIs<br/>Power BI"]
```

Every flow carries a correlation ID, a replay path and an owner; failed messages land in a dead-letter queue that someone is accountable for clearing.

## 8. Architecture governance and sample ADRs

Governance runs on TOGAF ADM phases with SABSA for security traceability: business attributes → risks → controls → the zones and conduits that enforce them. Decisions are recorded as ADRs and reviewed at an Architecture Review Board with a fixed service level.

**ADR-001 · Historian is the only OT-to-IT integration point**
- *Context:* several teams want direct reads from SCADA and DCS for dashboards and analytics.
- *Decision:* all operational data leaves through the Level 3 historian and its Level 3.5 replica.
- *Consequences:* one place to secure and monitor; tag curation becomes a governed product; some latency added (seconds, not minutes).

**ADR-002 · Unidirectional gateway for the highest-impact zones**
- *Context:* the risk assessment rates control-center and safety zones at the highest target security level.
- *Decision:* hardware-enforced one-way transfer for those zones; brokered replication elsewhere.
- *Consequences:* remote vendor support goes through the recorded remote-access path, never through the data path.

**ADR-003 · One asset identity across PI AF, EAM, GIS and CMDB**
- *Context:* asset records disagree between maintenance, GIS and IT.
- *Decision:* EAM functional location is the master; PI AF, ArcGIS and ServiceNow CMDB reference it.
- *Consequences:* data stewardship and reconciliation reports are required before integration go-live.

## 9. Quantitative risk with FAIR

| Scenario (illustrative) | Loss event frequency | Probable loss magnitude | Control that moves it |
|---|---|---|---|
| Vendor remote session used to reach a Level 2 engineering workstation | Reduced by brokered, recorded access with MFA and approval | Production downtime and safety review | BeyondTrust PRA through the DMZ; session recording |
| Ransomware in the enterprise spreads toward site systems | Reduced by DMZ and conduit allow-listing | Multi-day site outage | Zone segmentation; outbound-only replication |
| Historian data loss during a WAN outage | Reduced by store-and-forward | Production-accounting and compliance gaps | Buffering at historian and broker |

Results are expressed as annualized loss ranges so leadership can compare control spend to risk reduction.

## 10. First 90 days

| Days | Focus | Outputs |
|---|---|---|
| 1–30 | Listen and inventory | Stakeholder map across engineering, operations, cybersecurity and leadership; OT/IT integration inventory; current zone and conduit diagram; top-10 risks |
| 31–60 | Standards and decisions | Reference architecture by Purdue level; first ADRs; control mapping to NERC CIP, ISA/IEC 62443 and NIST SP 800-82; FAIR-scored risk register |
| 61–90 | Roadmap and governance | Sequenced multi-year roadmap (grid modernization, APM, integration, security); ARB cadence; integration standards for iPaaS and APIs; executive briefing |

## 11. Requirements crosswalk

| Requirement | Where it is addressed |
|---|---|
| Hybrid OT/IT architecture: SCADA, DCS, PLC, MES, historians (OSIsoft PI/AF) with ERP/EAM (SAP PM/MM, IBM Maximo, ServiceNow), Purdue Model zones | Sections 1, 2 and 7 |
| Grid modernization and APM: AMI, DERMS, VPP, ADMS, EV infrastructure, GIS field operations, predictive maintenance with IoT, digital twins and analytics | Sections 4 and 5 |
| Industrial cybersecurity and risk: NERC CIP, ISA/IEC 62443, NIST SP 800-82, NIST CSF, FAIR; segmentation, DMZs, secure remote access | Sections 3 and 9 |
| Cloud and data integration: Azure, AWS, GCP; MuleSoft, Boomi, API Management; telemetry, reporting, pipelines, run-as-one workflows | Sections 2 and 7 |
| EA governance: standards, ADRs, TOGAF ADM, SABSA; multi-year portfolios | Sections 8 and 10 |

## 12. Related applications on this GitHub account

| Repository | What it shows for this role |
|---|---|
| [zt-ai-agi-security](https://github.com/kennyb7322/zt-ai-agi-security) | Zones, conduits and policy-as-code: segmentation, identity and drift-detection layers in Terraform and Python |
| [azure-route-server-hub-and-spoke-multi-region-2-onpremises](https://github.com/kennyb7322/azure-route-server-hub-and-spoke-multi-region-2-onpremises) | Hybrid routing between cloud hubs and multiple on-premises sites |
| [wipro-boomi-ai-integration-command-center](https://github.com/kennyb7322/wipro-boomi-ai-integration-command-center) | Boomi, MuleSoft and Apigee integration patterns and failure handling |
| [vertex-ai-fedramp-command-center](https://github.com/kennyb7322/vertex-ai-fedramp-command-center) | A private, regulated data path from on-premises to cloud services |
| [GCP-Chaotic-Deploy](https://github.com/kennyb7322/GCP-Chaotic-Deploy) | Landing zone with chaos engineering, pre-deploy validation and FinOps |
| [TXDPSARB](https://github.com/kennyb7322/TXDPSARB) | Architecture Review Board intake, automation and dashboards |
| [payments-domain-command-center](https://github.com/kennyb7322/payments-domain-command-center) | Kafka domain events, durable workflows and reconciliation to the general ledger |
| [LLMRAG](https://github.com/kennyb7322/LLMRAG) | Retrieval over procedures and manuals, deployable fully on-premises |

---

Kenneth P. Barnes · Founder, CTO & CISO, UCS Solutions (est. 1993) · KBarnes@ucsolutions.com · 815-713-4151 · [ucsolutions.com](https://ucsolutions.com) · [linkedin.com/in/drkennethpbarnes](https://www.linkedin.com/in/drkennethpbarnes)
