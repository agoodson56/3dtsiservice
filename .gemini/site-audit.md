# 3D TSI Site Audit — Feb 14, 2026

## Pages (33 total source files, excluding dist/)

### Main Site (Root)
| File | Title | Has Header | Status |
|------|-------|-----------|--------|
| index.html | 3D Technology Services - Enterprise Systems Integration | ✅ | OK |
| locations.html | Our Locations - 3D Technology Services | ✅ | OK |
| privacy.html | Privacy Notice - 3D Technology Services | ✅ | OK |
| sitemap.html | Sitemap - 3D Technology Services | ✅ | OK |

### Service Pages (services/)
| File | Title | Has Header | Status |
|------|-------|-----------|--------|
| access-control.html | Access Control Systems | ✅ | OK |
| audio-video.html | Audio/Video | ✅ | OK |
| data-center.html | Data Center | ✅ | OK |
| fire-life-safety.html | Fire & Life Safety | ✅ | OK |
| networking.html | Networking | ✅ | OK |
| structured-cabling.html | Structured Cabling | ✅ | OK |
| video-surveillance.html | Video Surveillance | ✅ | OK |

### Division 9 Pages (division9/)
| File | Title | Has Header | Status |
|------|-------|-----------|--------|
| index9.html | Service Department | ✅ | OK — main D9 hub |
| apps.html | Applications Portal | ✅ | OK |
| case.html | Case Studies | ✅ executive-header | OK — has Home, Dashboard, Contact |
| brand.html | Brand Authority & Trust | ✅ self-contained nav | OK — has section nav + Dashboard link |
| certification.html | Certification Training Tracker | ✅ D9 nav added | OK |
| customer.html | Customer Service Portal | ✅ | OK |
| digital-transformation.html | Digital Transformation | ✅ standalone header | OK |
| enterprise-solutions.html | Enterprise Solutions | ✅ standalone header | OK |
| firmware.html | Firmware & License Portal | ✅ | OK |
| government.html | Government Experience | ✅ self-contained nav | OK — has section nav + Cleared Contractor badge |
| logos.html | Enterprise Clients | ✅ executive-header | OK — has Home, Dashboard, Contact |
| no-specials.html | Specials & Promotions | ✅ | OK |
| oncall.html | On-Call Schedule | ✅ D9 nav added | OK |
| podcast.html | Team Meeting 2026 | ✅ | OK |
| roi.html | ROI Calculator | ✅ D9 nav added | OK |
| service-blueprint.html | Blueprint for World-Class Service | ✅ | OK |
| sla.html | SLA Proposal Generator | ✅ D9 nav added | OK |
| strategic-it.html | Strategic IT Consulting | ✅ standalone header | OK |
| tech-brain.html | Tech Brain AI | ✅ D9 nav added | OK |
| why3d.html | Enterprise Technology Solutions | ✅ standalone header | OK |
| 3dtsiholidayspecial.html | Happy Holidays Special | ✅ D9 nav added | OK |
| 3dtsinewyearslaspecial.html | New Year's SLA Special | ✅ D9 nav added | OK |

## ✅ Audit Complete — All 33 pages now have headers and unique titles.

## Duplicate Check
- No duplicate titles found
- brand.html vs case.html vs logos.html vs government.html — similar template but unique content ✓
- enterprise-solutions vs strategic-it vs digital-transformation — similar standalone template but unique content ✓
- 3dtsiholidayspecial vs 3dtsinewyearslaspecial — seasonal promos, unique ✓

## Header Patterns
1. **Division 9 standard** (index9.html pattern): logo-container + nav with dropdowns + admin button
2. **Division 9 simple** (apps.html pattern): logo-container + simple nav + header-right button
3. **Standalone** (why3d, strategic-it, etc.): executive-header with grid layout
4. **Self-contained** (brand, case, etc.): inline <style> with own navigation embedded
