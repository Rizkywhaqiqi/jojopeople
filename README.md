# JOJO People

Employee Self-Service (ESS) JOJO Group. Admin HR remains in HRjj; this repository contains only employee-facing services.

## Modules
Profile, contracts, administrative requests, leave, published payslips, announcements and administrative decision notifications. Leave has a dedicated page. HR approves requests in HRjj. No payroll calculation or employee master-data editing here.

## Development
Node.js 24, npm install, copy .env.example for isolated local MySQL credentials, npm run dev. Run npm test, npm run typecheck, npm run lint and npm run build. HRjj owns migrations 0024/0025. Do not execute production migrations here.

## Deployment
Production HRjj DB_NAME was verified as defaultdb, not db_jojogrp. Use a dedicated restricted account, verified TLS, server-only credentials and isolated preview DB. Keep PEOPLE_ENABLED=false until live schema, grants and authenticated integration tests pass. The disabled portal displays maintenance information. No HR encryption keys or admin credentials are needed. PWA metadata only; offline caching and installability not verified. No service worker caches employee data.
