# Architecture Diagram (ASCII)

```
                     ┌──────────────────────────┐
                     │        Frontend UI        │
                     │  (React + Modular Components)
                     └──────────────┬───────────┘
                                    │
                                    ▼
                     ┌──────────────────────────┐
                     │     Routing Layer         │
                     │  /partner                 │
                     │  /groups/:groupId         │
                     │  /experiences/:experienceId
                     └──────────────┬───────────┘
                                    │
                                    ▼
                     ┌──────────────────────────┐
                     │   Application Logic       │
                     │  - Group flows            │
                     │  - Experience flows       │
                     │  - Partner config         │
                     │  - Translation engine     │
                     └──────────────┬───────────┘
                                    │
                                    ▼
                     ┌──────────────────────────┐
                     │   Integrations Layer      │
                     │  - API (Preview)          │
                     │  - Webhooks               │
                     │  - Partner automation     │
                     └──────────────┬───────────┘
                                    │
                                    ▼
                     ┌──────────────────────────┐
                     │   Infrastructure Layer    │
                     │  - CI Pipeline            │
                     │  - Audits & Reports       │
                     │  - Versioning & Releases  │
                     │  - Changelog Automation   │
                     └──────────────────────────┘
```
