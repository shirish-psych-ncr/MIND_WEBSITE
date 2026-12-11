# Website Design Specification

Status: Draft | Version: 0.1 | Owner: TBD | Last updated: 11 December 2026

TBD denotes an unresolved decision, not permission to invent a requirement.

## 0. Document contract

- **Purpose and scope** — Describe the current Mind Grace and Aasha public website and specify what to preserve, test and improve across its core journeys. This covers the public Astro routes, styles, assets, contact handoffs and browser tools.
- **Source of truth / references** — Source files establish current implementation. The supplied design-updated brief contributes campaign concepts, design targets and proposed changes. Its implementation directions are reference material for this document. Clinic-approved records establish publishable operational and clinical facts. Production tag settings, vendor data handling and actual service availability require independent checks.
- **Fixed requirements** — Preserve clean routes, working aliases, the four homepage paths, approved visual identities and direct contact. Treat claims, privacy, emergency boundaries and accessibility as release concerns. Keep the spec public-safe because the build copies the assets directory.
- **Flexible decisions** — Future dual-brand placement, bilingual rollout, typography consolidation, status palette adoption and request-flow improvements require review. Exact current tokens are recorded in §9.
- **Non-goals** — Patient portal, electronic records, payment, diagnostic scoring, automated clinical triage, scheduling engine and a framework migration.
- **Decision precedence** — Explicit requirements → accessibility and safety → approved design system → page-specific preferences.
- **Deviations** — Record intent, source, affected journey and required evidence in §19. “Current” means observed in source. “Target” and “candidate” express proposed design behaviour. Historical reports describe earlier snapshots.

## 1. Product and experience strategy

| Field | Specification |
|---|---|
| Website name / type | Mind Grace Neuropsychiatric Clinic and Aasha Early Intervention Centre. Public clinic, education and training website. |
| Problem addressed | Visitors need to distinguish psychiatric care, psychological care and child development services, and know what happens when they contact the clinic. Students need an identifiable route into training and institute guides. |
| Value proposition | Help visitors find relevant information and make an informed enquiry in Greater Noida. Keep service and clinician roles understandable without requiring medical vocabulary. |
| Primary objectives | Adult and child care discovery, confidence about a first visit, and an accessible handoff to the appropriate contact channel. |
| Secondary objectives | Training discovery, resource use, clinician and location verification, and recovery from direct arrivals on older URLs. |
| Primary success action | A visitor initiates an enquiry through a verified phone or appropriate request channel. A draft opening, call-link activation or form view measures intent only. |
| Secondary actions | Compare clinicians, read visit or fee information, get directions, find training, print a worksheet or choose a self-help tool. |
| Success metrics | Validate journey completion in usability tests. If approved, measure aggregate navigation and contact intent, fallback use and request errors. Baselines, thresholds, ownership and review cadence are TBD. A booked appointment requires evidence from clinic operations. |
| Constraints | Static-first site, heterogeneous legacy and shared CSS, optional external handoffs, English-first publishing, no public patient account and owner review for operational claims. |

## 2. Audience and context

| Audience | Need / job to be done | Entry context | Barrier | Desired outcome |
|---|---|---|---|---|
| Adult seeking care | Understand medication review, therapy or assessment options | Direct home, local search, clinician referral | Unfamiliar terminology, uncertainty about first visit | Relevant service and a clear enquiry path |
| Parent of a young child | Ask about speech, movement or everyday participation | Aasha search, referral, shared link | Worry about labels, fragmented information | Suitable service or assessment information and a family contact path |
| School-age caregiver | Discuss learning, attention or school support | Guide, school referral, Aasha hub | Complex overlap between concerns | Review useful observations and choose a next step |
| Person unsure whom to contact | Compare clinician roles or ask reception | Home, doctors, conditions | Fear of choosing incorrectly | Reach a person or a clear comparison without mandatory disclosure |
| Student or trainee | Find programmes or institute guides | Search, campus referral, homepage | Confusion about who offers a placement | Understand programme information and reach the training enquiry |
| Reader or returning visitor | Resume learning, tool use, print or visit planning | Bookmark, related links, search | Slow connection, missing app, remembered link | Continue with a clear way back or an alternative |
| Person needing urgent help | Locate urgent support quickly | Emergency link, direct arrival | Time pressure and distress | Immediate access to the emergency route and telephone action |

Design for mixed health and digital literacy. Define clinical terms when first used, use explicit labels alongside icons, and keep contact usable on narrow screens, with assistive technology and with JavaScript unavailable where possible. English is the current baseline. Reviewed Hindi and equivalent language routing are proposed. Trust depends on clear professional roles, consistent contact details, qualified wording, privacy and credible appointment expectations.

## 3. Experience principles

- **Tone** — Calm, respectful, matter-of-fact and specific. Use plain concern labels and describe what a visitor can expect, ask or prepare.
- **Clarity** — One clear page purpose, one visually dominant action per task area, short scanning sections and contextual links. Keep the clinic name and pathway visible early.
- **Autonomy** — Provide choices between service discovery, direct contact and educational material. Preserve explicit confirmation for clearing saved answers and deliberate handoffs to external services.
- **Progressive disclosure** — Expose the purpose, relevant concern and core action first. Use labelled disclosures for extended FAQs, detailed care explanations and advanced filters. Important contact and emergency information stays visible.
- **Consistency** — Match action labels to their outcome. Keep service names aligned across headings, navigation, form selections and related links.
- **Avoid** — Forced questionnaires, promotional urgency, autoplay by default, ambiguous success messages, nested interactive cards, diagnostic suggestions from an isolated concern and affiliations inferred from institute logos.

## 4. Information architecture

### 4.1 Sitemap

This is a visitor-facing grouping. The exact editorial parent of each route is recorded in §4.2. Several article URLs retain historical directory names.

```text
/
├── Adult care: /services, /mind-grace, /psychiatry, /therapy, /assessments, /conditions
├── Child development: /child-development, /aasha
│   ├── Aasha services, booking and developmental check-in
│   └── /aasha/learning, linked guides and printable worksheets
├── Training: /academic-training, /clinical-psychology-internship, /student-internship-guides
├── Reading and tools: /blog, /blog/adult, /blog/children, /resources, /tools/*
├── Trust: /about, /doctors, /dr-anita-sharma, /gallery, /testimonials
├── Visit: /contact, /location, /process, /fees, /teleconsultation, /book
└── Utility: /landing, /emergency, /site-map, policies, /thank-you, /404, /offline
```

### 4.2 Route inventory

The table enumerates Astro source routes plus the static offline fallback. Page-purpose labels use actual source titles or route labels where metadata is generated. The parent is the source editorial classification. The primary action is the expected design action for each template. “Source” records existence, “noindex” records an explicit source directive and neither claims live index status. Template IDs reference §7.

| Route | Page purpose | Audience | Parent | Primary action | Template | Status |
|---|---|---|---|---|---|---|
| `/` | Home | All visitors | — | Choose a pathway | H01 | Source |
| `/404` | Page Not Found | Public visitors | `/` | Read or recover | U02 | Source, noindex |
| `/aasha` | Aasha | Parents and caregivers | `/` | Explore child care | H03 | Source |
| `/aasha/autism-early-intervention` | Autism Early Intervention in Greater Noida | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/behavioural-support` | Behavioural Support | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/book` | Book an Aasha Child Assessment | Parents and caregivers | `/aasha` | Open draft or call | B02 | Source |
| `/aasha/child-psychiatry` | Child Psychiatry | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/developmental-assessment` | Developmental Assessment | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/developmental-check-in` | Child Development Check-In | Parents and caregivers | `/aasha` | Review observations | R04 | Source |
| `/aasha/echolalia` | Echolalia in Children: Meaning, Examples and Support | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/learning` | Learning hub | Readers and trainees | `/aasha` | Open an item | R01 | Source |
| `/aasha/occupational-therapy` | Occupational Therapy | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/resources/assessment-visit-planner` | Assessment Visit Planner | Parents and caregivers | `/aasha/learning` | Print or save | R03 | Source |
| `/aasha/resources/daily-comfort-diary` | Daily Comfort Diary | Parents and caregivers | `/aasha/learning` | Print or save | R03 | Source |
| `/aasha/resources/school-support-planner` | School Support Planner | Parents and caregivers | `/aasha/learning` | Print or save | R03 | Source |
| `/aasha/special-education` | Special Education | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/speech-language-therapy` | Speech Language Therapy | Parents and caregivers | `/aasha` | Request an assessment | D02 | Source |
| `/aasha/therapy-costs` | Affordable Autism Therapy in Greater Noida | Visitors planning care | `/aasha` | Take the visit action | V01 | Source |
| `/about` | About the clinic | Visitors comparing care | `/` | Review team or care | T01 | Source |
| `/academic-training` | Academic training | Students and trainees | `/` | Explore training | H04 | Source |
| `/addiction-substance-use` | Addiction and Substance Use Enquiries | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/adhd-autism-assessment` | ADHD and Autism Assessment | Adults and caregivers | `/aasha` | Ask about care | D01 | Source |
| `/anxiety-therapy-near-me` | What anxiety can look like | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/approach` | Our Mental Health Care Approach | Adults and caregivers | `/about` | Ask about care | D01 | Source |
| `/assessments` | Mental Health Assessments in Greater Noida | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/awareness-and-patient-rights` | Information and patient rights | Public visitors | `/about` | Read or recover | U02 | Source |
| `/bipolar-mood-disorders` | Bipolar and Mood Disorders | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/blog` | Journal | Readers and trainees | `/` | Open an item | R01 | Source |
| `/blog/adult` | Adult mental health | Readers and trainees | `/blog` | Open an item | R01 | Source |
| `/blog/children` | Child development articles | Readers and trainees | `/aasha` | Open an item | R01 | Source |
| `/blog/iilm-psychology-internship` | IILM Psychology Internship Guide | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/aiims-delhi-psychology-internship` | AIIMS Delhi Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/amity-aips-noida-psychology-internship` | Amity Aips Noida Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/amity-greater-noida-psychology-internship` | Amity Greater Noida Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/amity-university-psychology-internship` | Amity University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/apeejay-stya-psychology-internship` | Apeejay Stya Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/aud-psychology-internship` | Aud Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/central-university-haryana-psychology-internship` | Central University Haryana Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/christ-delhi-ncr-psychology-internship` | Christ Delhi NCR Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/du-jamia-psychology-internship` | Du Jamia Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/galgotias-university-psychology-internship` | Galgotias University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/gautam-buddha-university-psychology-internship` | Gautam Buddha University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/gd-goenka-psychology-internship` | Gd Goenka Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/gims-greater-noida-psychology-internship` | Gims Greater Noida Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/government-colleges-noida-faridabad-psychology-internship` | Government Colleges Noida Faridabad Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/gs-medical-college-psychiatry-internship` | Gs Medical College Psychiatry Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/gurugram-university-psychology-internship` | Gurugram University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/hrit-ghaziabad-psychology-internship` | Hrit Ghaziabad Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/ibhas-psychology-internship` | Ibhas Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/ignou-psychology-internship` | Ignou Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/iilm-gurugram-psychology-internship` | Iilm Gurugram Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/iilm-university-psychology-internship` | Iilm University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/iimt-university-psychology-internship` | Iimt University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/ims-ghaziabad-psychology-internship` | Ims Ghaziabad Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/jamia-hamdard-psychology-internship` | Jamia Hamdard Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/jgu-sonipat-psychology-internship` | Jgu Sonipat Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/jiit-psychology-internship` | Jiit Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/kr-mangalam-psychology-internship` | Kr Mangalam Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/lingayas-faridabad-psychology-internship` | Lingayas Faridabad Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/mamc-delhi-psychiatry-internship` | Mamc Delhi Psychiatry Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/mindfulness-performance-exam-anxiety` | Mindfulness for Performance and Exam Anxiety | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/mriirs-psychology-internship` | Mriirs Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/mvn-university-psychology-internship` | Mvn University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/nfsu-delhi-psychology-internship` | Nfsu Delhi Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/nicfs-rohini-psychology-internship` | Nicfs Rohini Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/niu-greater-noida-psychology-internship` | Niu Greater Noida Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/overthinking-vs-anxiety` | Overthinking vs Anxiety | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/pdm-university-psychology-internship` | Pdm University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/psychiatrist-vs-psychologist-depression` | Psychologist vs Psychiatrist for Depression | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/psychology-institutions-delhi-ncr` | Psychology Institutions in Delhi NCR | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/santosh-university-psychology-internship` | Santosh University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/scheduled-worry-time-technique` | How to Stop Overthinking | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/sgt-university-psychology-internship` | Sgt University Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/sharda-university-psychology-internship` | Sharda University Psychology Programmes: Student Guide | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/sleep-and-anxiety-cycle` | The Sleep and Anxiety Cycle | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/stimulus-control-therapy` | Stimulus Control Therapy for Insomnia | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/tiss-psychology-internship` | Tiss Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/understanding-anxiety-clinical-treatment` | Understanding Anxiety: Symptoms and Clinical Treatment | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/vimhans-psychology-internship` | Vimhans Psychology Internship | Readers and trainees | `/student-internship-guides` | Read and explore sources | R02 | Source |
| `/blog/pages/adult/when-to-see-a-psychiatrist` | When to See a Psychiatrist | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/blog/pages/child/autism-and-adhd-differences` | Autism And ADHD Differences | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/autism-gut-health-and-diets` | Autism Gut Health And Diets | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/autism-screening-and-assessment` | Autism Screening And Assessment | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/autism-treatment-evidence` | Autism Treatment Evidence | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/developmental-regression` | Developmental Regression | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/early-signs-of-autism` | Early Signs of Autism | Readers and trainees | `/blog/children` | Read and explore sources | R02 | Source |
| `/blog/pages/child/folinic-acid-and-autism` | Folinic Acid And Autism | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/mitochondria-and-autism` | Mitochondria And Autism | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/mthfr-methylation-and-autism` | Mthfr Methylation And Autism | Readers and trainees | `/aasha/learning` | Read and explore sources | R02 | Source |
| `/blog/pages/child/school-concerns-and-adhd` | School Concerns and ADHD | Readers and trainees | `/blog/children` | Read and explore sources | R02 | Source |
| `/blog/pages/child/sensory-overload-at-home` | Sensory Overload at Home | Readers and trainees | `/blog/children` | Read and explore sources | R02 | Source |
| `/blog/pages/child/speech-delay-red-flags` | Speech Delay Red Flags | Readers and trainees | `/blog/children` | Read and explore sources | R02 | Source |
| `/blog/quetiapine-prescription-greater-noida` | Quetiapine Prescription in Greater Noida | Readers and trainees | `/blog/adult` | Read and explore sources | R02 | Source |
| `/book` | Request a Psychiatry or Therapy Appointment | Adult patients and caregivers | `/contact` | Open form or call | B01 | Source |
| `/child-development` | Child Development Support | Parents and caregivers | `/aasha` | Explore child care | H03 | Source |
| `/child-student-mental-health` | Children and students | Adults and caregivers | `/aasha` | Ask about care | D01 | Source |
| `/clinical-psychology-internship` | Start with your learning goals | Students and trainees | `/academic-training` | Explore training | H04 | Source |
| `/conditions` | Conditions | Adults and caregivers | `/services` | Explore a service | H02 | Source |
| `/consent` | Consent Notice | Public visitors | `/about` | Read or recover | U02 | Source |
| `/contact` | Visit and contact | Visitors planning care | `/` | Take the visit action | V01 | Source |
| `/depression-anxiety` | Depression and Anxiety Care | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/depression-in-older-adults` | Depression in Older Adults: Signs, Assessment and Support | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/depression-treatment-ncr` | Assessment before treatment | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/disclaimer` | Medical Disclaimer | Public visitors | `/about` | Read or recover | U02 | Source |
| `/doctors` | Psychiatrist & Clinical Psychologist | Visitors comparing care | `/about` | Review team or care | T01 | Source |
| `/dr-anita-sharma` | Dr. Anita Sharma, Psychiatrist in Greater Noida | Visitors comparing care | `/about` | Review team or care | T01 | Source |
| `/emergency` | Emergency Mental Health Help | Visitors seeking urgent help | `/` | See urgent call action | U01 | Source |
| `/evidence-based-therapies` | Therapy approaches | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/faq` | Mental Health Clinic FAQs | Readers and trainees | `/resources` | Open an item | R01 | Source |
| `/fees` | Psychiatrist, Therapy & Assessment Fees in Greater Noida | Visitors planning care | `/contact` | Take the visit action | V01 | Source |
| `/gallery` | Clinic Gallery & Photos | Visitors comparing care | `/about` | Review team or care | T01 | Source |
| `/high-functioning-depression-guide` | High-Functioning Depression: Signs, Assessment and Support | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/landing` | Find Care or Training | Patients and trainees | `/` | Choose enquiry type | B03 | Source |
| `/learning-disability-assessment` | Learning Disability Assessment | Adults and caregivers | `/aasha` | Ask about care | D01 | Source |
| `/location` | Psychiatry Clinic Location in Gamma II, Greater Noida | Visitors planning care | `/contact` | Take the visit action | V01 | Source |
| `/mind-grace` | Mind Grace Neuropsychiatric Clinic | Adults and caregivers | `/about` | Explore a service | H02 | Source |
| `/ocd-panic-ptsd` | OCD, Panic and PTSD Support | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/offline` | Offline - Mind Grace Neuropsychiatric Clinic | Public visitors | — | Read or recover | U02 | Static fallback, noindex |
| `/online-therapy-india` | Is remote care suitable? | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/perceived-burdensomeness` | Feeling Like a Burden: Understanding the Thought and Finding Support | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/privacy` | Privacy Notice | Public visitors | `/about` | Read or recover | U02 | Source |
| `/process` | First Mental Health Visit in Greater Noida | Visitors planning care | `/contact` | Take the visit action | V01 | Source |
| `/psychiatrist-greater-noida` | Psychiatrist in Greater Noida | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/psychiatrist-in-noida` | Psychiatrist Near Noida | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/psychiatrist-vs-psychologist` | Psychiatrist, psychologist and counsellor: what is the difference? | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/psychiatry` | Psychiatry Consultations | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/psychology-counselling` | Psychology, Counselling & Therapy in Greater Noida | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/psychosis-schizophrenia` | Psychosis and Schizophrenia Care | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/resources` | Resources and tools | Readers and trainees | `/` | Open an item | R01 | Source |
| `/schizophrenia-bipolar-care` | Complex symptoms need context | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/services` | Care and services | Adults and caregivers | `/` | Explore a service | H02 | Source |
| `/site-map` | Explore the site | Readers and trainees | `/` | Open an item | R01 | Source |
| `/sleep-and-autism-guide-indian-parents` | Sleep and Autism: Guide for Indian Parents | Readers and trainees | `/aasha` | Read and explore sources | R02 | Source |
| `/sleep-eating-disorders` | Sleep and Eating Disorder Enquiries | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |
| `/specialized-consultations` | Specialized Mental Health Enquiries | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/student-internship-guides` | Internship guides | Readers and trainees | `/academic-training` | Open an item | R01 | Source |
| `/teleconsultation` | Teleconsultation in India | Visitors planning care | `/contact` | Take the visit action | V01 | Source |
| `/terms` | Terms of Service | Public visitors | `/about` | Read or recover | U02 | Source |
| `/testimonials` | Patient Experiences | Visitors comparing care | `/about` | Review team or care | T01 | Source |
| `/thank-you` | Booking Confirmation | Public visitors | `/contact` | Read or recover | U02 | Source, noindex |
| `/therapy` | Clinical Psychologist in Greater Noida | Adults and caregivers | `/services` | Ask about care | D01 | Source |
| `/tools/butterfly-tapper` | Butterfly Tapper | Tool users | `/resources` | Use or stop tool | R05 | Source |
| `/tools/eye-movement` | Lateral Grounding Tool | Tool users | `/resources` | Use or stop tool | R05 | Source |
| `/tools/guided-breathing` | Guided Breathing Tool | Tool users | `/resources` | Use or stop tool | R05 | Source |
| `/tools/horizon-scan` | Horizon Scan Tool | Tool users | `/resources` | Use or stop tool | R05 | Source |
| `/tools/hypnos-fractal` | Fractal Tool | Tool users | `/resources` | Use or stop tool | R05 | Source |
| `/tools/leaf-on-stream` | The River of Release | Tool users | `/resources` | Use or stop tool | R05 | Source |
| `/trauma-grief-support` | Trauma and Grief Support | Adults and caregivers | `/conditions` | Ask about care | D01 | Source |

### 4.3 Navigation

- **Global** — Shared header presents Home, Services, Explore, Training, Contact and the booking action. Use the brand logo as a home link. Aasha can supply its own mark to the shared shell.
- **Secondary** — Group adult services and conditions, child care, academic training and resources. Contextual links must lead to a related service, guide or visit task. Generated relationship panels supply up to four destinations and a directory link.
- **Mobile** — Keep menu, booking and accessibility actions reachable. Opening and dismissal need an announced state, sane focus order and focus return. Verify the narrow header with long labels and larger text.
- **Breadcrumbs / search** — Use static editorial trails and the site directory. Blog and internship discovery may use collection-level search or filters. A global search commitment is TBD.
- **Footer and utilities** — Include clinic contact, policy links, an Aasha block and routes back to care, education and visit preparation. Keep the emergency strip distinguishable from routine booking.
- **Active and deep links** — Identify the current route or breadcrumb item where applicable. Preserve anchors, including `/doctors#dr-sana-firdous`, and check that the sticky header does not cover the target.
- **Recovery** — Retain normal browser Back, functional direct links beneath enhancements, 404 and offline alternatives, and meaningful navigation after incomplete tasks.

## 5. User journeys

| Journey | Trigger / entry | Intent | Steps / touchpoints | Friction | Success | Recovery |
|---|---|---|---|---|---|---|
| Adult enquiry | Home, local search, referral | Get appropriate care | Service → clinician or first visit → call or /book | Role uncertainty, external form | Visitor knows whether they called or submitted a request | Call or email, return to clinician comparison |
| Aasha enquiry | Parent referral, search, home | Ask about development | Concern → service → /aasha/book or call | Unsure which service, app unavailable | Clear follow-up expectations | Call, choose general enquiry, return to hub |
| Family preparation | Guide or Aasha referral | Organise observations | Check-in or worksheet → review → print or optional share | Sensitive answers, interrupted session | Readable record and user-controlled exit | Edit, resume only if saved, reset or print |
| Academic enquiry | Search or training card | Understand eligibility and options | Training hub → programme or institute guide → enquiry | Historic URL, unclear affiliation | User reaches the right training contact | Browse directory or contact |
| Urgent support | Emergency link or direct arrival | Act quickly | Emergency page → clear telephone action | Distress, slow network | Action visible without overlays | Keep telephone link available in shell |
| Returning reader | Bookmark, history, cache | Resume reading or a tool | Deep link → contents or tool controls → return | Old alias, no network | Context and accessible controls restored where supported | Alias, offline fallback, /resources or /site-map |

### 5.1 Journey skeleton

```mermaid
flowchart TD
    A["Direct, search, referral, campaign or return"] --> B["Orient to care, training or resources"]
    B --> C["Compare services, read a guide or ask reception"]
    B --> U["Urgent help"]
    U --> V["Emergency information and call action"]
    C --> D{"Ready to enquire?"}
    D -->|Yes| E["Choose call, adult form or WhatsApp draft"]
    D -->|No| F["Review clinician, fees, first visit or directions"]
    F --> C
    E --> G{"Channel available?"}
    G -->|Yes| H["Explain what was opened and what happens next"]
    G -->|No| I["Explain the failure and show an alternative"]
    I --> E
```

On direct arrivals, name the current service and parent route before assuming prior knowledge. Use return links and plain contact on interrupted paths. Visitors may leave disclosures or incomplete forms without being pressured to continue. Saving check-in answers is explicitly optional. Campaign URLs may use approved non-sensitive source tags. Never encode a health interest in such tags.

## 6. Task flows and interaction logic

| Flow | Preconditions | Steps | Decision branches | Validation | Success | Failure / recovery |
|---|---|---|---|---|---|---|
| Adult form | Open /book | Read notice → choose to open → load Google Form | Consent denied, iframe load or timeout | Consent state and actual pre-consent network behaviour require verification. External fields and submission are vendor-owned. | Show form available and let the provider report submission | Explain timeout or refusal and offer phone/email |
| Aasha enquiry | Open /aasha/book | Choose service → enter minimal details → open WhatsApp draft | No app, cancelled, link fallback | Check recipient, required fields, enum and encoding | Draft opened for visitor review | Keep phone visible, allow another attempt |
| Landing enquiry | Open /landing | Pick patient or academic flow → complete applicable fields → open draft | Different fields by intent, external app unavailable | Test each form independently and review which entries become URL content | Visitor can edit and send in WhatsApp | Leave the page usable and keep a plain contact route |
| Check-in | One child, user chooses to begin | Enter age and context → answer active prompts → review and edit → print or share | Age changes, uncertain responses, reported lost skills, blocked storage | Validate age and active completion, prune branches, schema-check restored data | Reviewable non-scored summary | Focus unanswered item, recover fresh session, confirm reset |
| Choose service or article | Hub or collection available | Browse → optionally filter → open result | Empty result or script unavailable | Ensure filters and count agree and links remain functional | Relevant destination reached | Clear filters or use the directory |
| Use interactive tool | Tool opens or valid cached copy available | Read controls → start → pause/stop → return | Reduced motion, offline, interrupted session | Keyboard, time controls and announcements | User can end at any point | Stop motion/audio and allow return to resources |

No public authentication is required for these flows. Front-end handoffs do not prove recipient delivery or prevent duplicate requests. A future site-owned submission would require separately approved fields, durable acceptance, retry semantics and duplicate prevention. The adult form uses an iframe with a source URL present in markup. Test whether the consent gate controls network loading as well as visibility. Check-in is memory-first, can opt into one versioned browser record and asks before clearing answers. It never automatically transmits responses. Its separately consented WhatsApp draft is editable. Return from external services should leave the original page and alternative contact usable.

## 7. Page-level specifications

Each route in §4.2 references a design template below. Section orders describe the preferred reading order. Legacy pages may vary. Metadata descriptions below are editorial contracts and existing source owns published wording.

| ID / page template | Purpose, audience and entry | Primary / secondary CTA | Required content and evidence | SEO and exits |
|---|---|---|---|---|
| H01 Home | Orient all visitors arriving directly or by brand search | Explore care / Choose your path | Clinic H1, local context, four entry cards and shared help | Current title “Mind Grace Neuropsychiatric Clinic, Greater Noida”. Description names adult care and Aasha. Canonical root. Exit via services, child development, training or blog. |
| H02 Adult care hub | Compare care routes from home or local search | Choose a service / plan a first visit | Adult care scope, service links, role and visit context, Aasha handoff | Distinguish hub purpose from condition and consultation pages. Exit to detail, booking or location. |
| H03 Child hub | Translate a caregiver concern into a next step from referral or search | Explore a service / request assessment | Aasha logo, concern chooser, services, clinical leadership, care journey and learning | Brand + child development + location, with plain language description. Exit via service, learning, phone or booking. |
| H04 Training hub | Explain training, programme eligibility and enquiries to students | Explore programmes / find a guide | Actual offering, timely eligibility and application information, separate intent and institute caveats | Training-specific titles. Exit to programme, guide directory or enquiry. |
| D01 Care and condition detail | Explain clinical, service or concern terms to direct and referred visitors | Ask about care / compare related options | Clear service scope, what a visit may involve, differences between concern and diagnosis, approved evidence, contextual FAQs | Unique service or concern, location only when relevant. Exit to hub, related service, booking or emergency help where warranted. |
| D02 Aasha service detail | Answer caregiver questions about roles and first steps | Request an assessment / read related support | Service data, relevant concerns, process, FAQs and service-aware booking | Service + Aasha and reviewed summary. Exit to child hub or appropriate booking destination. |
| T01 Clinic and clinician pages | Establish trust from home, service or brand search | Meet a clinician or choose the relevant enquiry / compare care | Verified identities and roles, real photos when approved, scope, location and relevant qualifications | Names and roles consistent in page copy, title and schema. Exit to service, clinician or booking. |
| V01 Visit and contact | Help people plan arrival, cost, remote visit or contact | Call, get directions or review visit steps / book | Clinic-specific facts, readable address, approved fee or policy scope and working fallback | Page-title task matches intent. Exit to appropriate clinic or emergency information. |
| B01 Adult booking | Open the current routine enquiry channel from clinic pages | Open form / call or email | Consent notice, third-party handoff, failure status and no implied slot | Booking title and purpose. Exit via vendor form or verified alternate contact. |
| B02 Aasha booking | Request child service information from Aasha hub or detail | Open WhatsApp draft / call | Approved service options, minimal fields, editable external draft and clear next step | Child appointment enquiry title and description. Exit via WhatsApp or contact. |
| B03 Patient and academic landing | Allow campaign arrivals to choose a distinct intent | Enter patient or academic flow / browse offerings or clinicians | Two intents, relevant services and programmes, clinicians, forms, access details | Current title “Find Care or Training” with brands and location. Verify canonical decision before creating campaign variants. |
| R01 Resource or directory index | Browse or filter collections, guides and tools | Open item / clear filters or change collection | Descriptive entries, counts or empty message where filtered, prominent key links | Unique collection title, indexability and static discovery links. Exit to article, worksheet, tool or relevant hub. |
| R02 Editorial article or institute guide | Read an answer, compare evidence or find institute-specific context | Read or navigate within article / related guide | Authorship, dates and sources where available, useful headings, distinct affiliation wording | Unique article title and description, applicable article schema. Exit to related reading or service. |
| R03 Worksheet | Prepare for assessment, comfort support or school discussion | Print or save PDF / browse Aasha resources | Prompts with writing space and print CSS. No public form required. | Unique worksheet name and description. Exit to learning hub or relevant service. |
| R04 Developmental check-in | Organise one child's observations before a conversation | Start or review / print, edit or optionally share | Private-use explanation, age routing, review, scoped next steps and optional storage | Current title “Child Development Check-In” with Aasha. Exit to assessment enquiry or learning. |
| R05 Interactive tool | Use one self-directed exercise or animation | Start, pause or stop / return to resources | Controls, orientation, reduced-motion alternative, offline behaviour and clear exit | Give each tool distinct metadata. Use explicit source robots directives as applicable. |
| U01 Emergency | Give immediate access to urgent information | Call 112 / read other listed support | Emergency action first, clear scope and approved details | Emergency-specific title. Preserve direct links from the shell. |
| U02 Policy and recovery | Explain policies or recover from missing, offline or confirmation states | Read policy or return to a meaningful route / contact | Specific status, policy owner or fallback paths. Confirmation copy requires a known triggering event. | 404 and confirmation states preserve source noindex. Verify public policy metadata and offline handling. |

| Templates | Order | Section | Purpose and content | Component / action | Responsive behaviour |
|---|---:|---|---|---|---|
| H01–H04 | 1 | Hero | Name the pathway, location or audience and the next useful action | Heading, summary, primary link | Text first, natural height, CTA can wrap |
| H01–H04 | 2 | Pathway listing | Surface the shortest route by need or intent | Linked rows or service cards | Stack when labels wrap poorly or targets collide |
| H02–H04 | 3 | Context and contact | Add relevant visit, team, programme or care information | Disclosure, step list or contact panel | Keep essential action outside a collapsed region |
| D01–D02, T01 | 1 | Intro or profile | Explain service or role before technical detail | Hero, clinician portrait or role comparison | Collapse split layouts. Keep name and role in text. |
| D01–D02, T01 | 2 | Details and next step | Scope, first visit, evidence and relevant handoff | Section list, FAQ, call or book link | Stack cards and keep contact within normal flow |
| V01, B01–B03 | 1 | Context and channel choices | Set expectations before contact or entering details | Action strip, intent switch or direct links | Keep call and caution text visible at 320px |
| B01–B03 | 2 | Gate, form or draft | Show applicable controls and what happens next | Consent, field group, inline errors, iframe or handoff | One field column on narrow view. Focus scrolls clear of sticky UI. |
| R01–R03 | 1 | Listing, contents or print entry | Help visitors find or prepare content | Search/filter, article contents or print action | Reflow lists and use scrollable wide tables where necessary |
| R02–R03 | 2 | Article or worksheet | Deliver the evidence or practical prompts | Reading column, citations, print layout | Print removes shell and unrelated controls |
| R04–R05 | 1 | Instructions and controls | Explain use, privacy or exercise settings | Start, options and fallback | Keep stop/back reachable in portrait and landscape |
| R04–R05 | 2 | Active task and review | Answer or use the tool, stop or review next steps | Wizard, result, pause, edit and print | Current focus and available actions remain visible |
| U01–U02 | 1 | Urgent action, policy or recovery state | Make the status and available action understandable | Call, contact, browse or return | Keep the main action visible without scrolling past decoration |

**Page acceptance.** H01 exposes all four paths with usable labels. H02–H04 have an onward link for each listed concern or offering. D01–D02 distinguish scope from outcomes and keep a working return. T01 exposes clinician name and role even when a portrait fails. B01–B03 test keyboard, timeout, invalid input and third-party cancellation. R01 offers clear-filter recovery and durable links. R02–R03 preserve readable source attribution or print output. R04 handles every active answer, uncertainty, reset and blocked storage. R05 supports interruption, reduced motion and a keyboard exit. U01 exposes the urgent call action immediately. U02 returns visitors to functional destinations. Dynamic state contracts appear in §11.

## 8. Layout system

| Rule | Current baseline and design use |
|---|---|
| Shell | Shared emergency strip, header and navigation, main landmark and footer. The skip link targets `#main-content`. Legacy pages can carry additional markup. Ensure only the intended landmarks are exposed. |
| Width and gutter | Foundation wide maximum `1520px`. Gutter `clamp(1rem, 3vw, 3rem)`, with `.875rem` at max-width 600px. Base widths `min(90%, 700px)`, `min(90%, 1200px)`, `min(90%, 1400px)`. Connected reading panel max `1120px`. |
| Grid and alignment | Start with one column. Use two-up pathway or clinician layouts when content fits. Aasha service list uses auto-fit with a `15rem` minimum bounded by available width. Align section headings and primary edges to the same gutter. |
| Spacing | Homepage section `clamp(2.75rem, 6vw, 4.5rem)`. Base section spacing `clamp(4rem, 8vw, 8rem)`. Choose spacing from the base scale and reserve large gaps for section changes. |
| Reading width | Base narrow container caps at 700px and homepage intro at 46ch. Target roughly 55–75 characters for long prose where the template allows. Allow user text enlargement and font substitution. |
| Layering | Foundation header 1000, mobile overlay 1190, panel 1200, desktop submenu 1250, accessibility panel 1300 and focused skip-link header 1400. Local tool/gallery overlays stay within their context. Confirm computed stacking in legacy shells. |
| Overflow | Let labels, badges and metadata wrap. Scroll a genuinely wide table locally with a readable label or hint. Check component widths directly because global overflow clipping can conceal a defect. |
| Reusable sections | Intro + pathways, reading article + sources, profile + care CTA, contact handoff and printable resource. Preserve DOM and keyboard order when the grid changes. |

## 9. Visual design system

### 9.1 Art direction

Mind Grace uses warm neutrals, relationship to the rose identity and strong burgundy actions. Aasha uses its existing mark and the shared shell to keep navigation familiar. Use calm, purposeful real photography and clear line icons where the meaning is also expressible in text. Source uses Lucide markers in several templates. Avoid logo recoloring, illustrative metaphors that trivialise disability, decorative number badges, purely promotional gradients, unsupported trust badges and visual noise. Campaign assets described in the attachment remain historical references. Web assets below establish the current visual baseline.

### 9.2 Color tokens

Hex values are source literals unless marked candidate. In high contrast, the core surface and ink palette resolves to white and near-black, with a burgundy action. Test actual states and foreground/background pairs where legacy CSS overrides them.

| Role | Token / mapping | Light | Dark | High contrast or note |
|---|---|---|---|---|
| Canvas | `--mg-bg` | `#FFFAF9` | `#1D1217` | `#FFFFFF` |
| Strong surface | `--mg-surface-strong` | `#FFFFFF` | `#2C1A22` | `#FFFFFF` |
| Soft surface | `--mg-surface-soft` | `#FFF1F4` | `#40232E` | `#FFFFFF` |
| Main ink | `--mg-ink-strong` | `#28171D` | `#FFF8FA` | `#111111` |
| Muted ink | `--mg-ink-muted` | `#4F3B44` | `#F0DCE3` | `#111111` |
| Link / shared primary fill | `--mg-link` | `#7A1038` | `#FFD3DF` | `#5B0034` |
| Link hover | `--mg-link-hover` | `#5D0C2B` | `#FFFFFF` | `#111111` |
| Decorative accent | `--mg-accent` | `#D81B60` | `#FFB4CA` | Verify component overrides |
| Primary action text | `--mg-surface-strong` on shared primary fill | `#FFFFFF` | `#2C1A22` | `#FFFFFF` |
| Strong border | `--mg-border-strong` | `#A47486` | `#B77B8E` | `#333333` |
| Focus | `--mg-focus` | `#6F0D31` | `#FFD3DF` | `#111111` |
| Brand support | `--mg-baby` / `--mg-line` | `#FBC6D4` / `#D7A3B2` | Check actual surface | Avoid for meaning by itself |
| Footer reference | `--mg-footer` / `--mg-footer-ink` | `#351B25` / `#FFF5F8` | Check final footer selectors | Footer has local style rules |
| Emergency strip | Static strip background | `#FFF7F8` | Check computed theme | Add explicit urgent wording and link |
| Form failure | Existing loading wrapper styles | `#DC2626` text, `#FEF2F2` surface, `#EF4444` border | Page-level style review | Error also conveyed in text/status |
| Candidate success | Success ink / surface | `#24633D` / `#EDF7EE` | TBD | Proposal for shared status palette |
| Candidate warning | Warning ink / surface | `#795000` / `#FFF3D5` | TBD | Proposal for shared status palette |
| Candidate error | Error ink / surface | `#A51D24` / `#FDEBEC` | TBD | Proposal for shared status palette |
| Candidate Aasha accents | Brand exploration from brief | `#C92329`, `#A51D24`, `#EFA000`, `#FFF3D5` | TBD | Test gold with dark text and preserve mark colors |

Base CSS uses OKLCH values for `--color-success` `oklch(65% 0.15 150)`, `--color-error` via `--rose-500` `oklch(58% 0.20 20)`, and `--color-warning` via `--amber-300` `oklch(78% 0.18 80)`. The candidate hex pairs describe a possible accessible semantic palette. They require design approval and implementation before use. Current primary button fill and foreground come from the shared link/surface mapping. Use strong text for small labels and test links, focus indicators, status borders and disabled controls separately.

| Checked foreground / background | Contrast |
|---|---:|
| Light body `#28171D` / `#FFFAF9` | 16.49:1 |
| Dark body `#FFF8FA` / `#1D1217` | 17.43:1 |
| Light primary `#FFFFFF` / `#7A1038` | 10.72:1 |
| Dark primary `#2C1A22` / `#FFD3DF` | 12.23:1 |
| High-contrast primary `#FFFFFF` / `#5B0034` | 14.05:1 |
| Candidate success `#24633D` / `#EDF7EE` | 6.54:1 |
| Candidate warning `#795000` / `#FFF3D5` | 6.43:1 |
| Candidate error `#A51D24` / `#FDEBEC` | 6.52:1 |

These ratios are calculated from the opaque hex pairs. Verify rendered states separately where the cascade, transparency or imagery changes the pairing.

### 9.3 Typography, geometry and motion tokens

| Token group | Values and intended use |
|---|---|
| Families | Foundation body and shell use Inter with system sans fallback. Base sans uses Plus Jakarta Sans, display serif uses Cormorant Garamond with Georgia fallback and mono uses JetBrains Mono with Fira Code fallback. Page CSS may override. Hindi font selection is TBD, with Noto Sans Devanagari a candidate. |
| Display / H1 | Base display `--font-size-6xl: clamp(3rem, 2.5rem + 4vw, 6rem)`. Homepage H1 `clamp(2.3rem, 5.5vw, 3.9rem)`, line height 1.05, tracking −0.03em. Use one task-led H1. |
| H2–H3 | Base 4xl `clamp(2rem, 1.5rem + 2.5vw, 3.5rem)`, 3xl `clamp(1.75rem, 1.5rem + 1.5vw, 2.5rem)`. Homepage H2 `clamp(1.8rem, 4vw, 2.7rem)`, line height 1.1. Use existing template scale. |
| H4–H6 | Follow semantic nesting. Base 2xl, xl and lg are `clamp(1.5rem, 1.25rem + 1.25vw, 2rem)`, `clamp(1.25rem, 1.1rem + .75vw, 1.5rem)` and `clamp(1.125rem, 1rem + .5vw, 1.25rem)`. These provide available sizes, with site-wide H4–H6 mapping TBD. |
| Body | `clamp(1rem, .95rem + .25vw, 1.125rem)`, base line height 1.6 and foundation body 1.65. Body weight 400 is the reading default. |
| Labels and captions | Small `clamp(.875rem, .85rem + .25vw, 1rem)`, extra-small `clamp(.75rem, .7rem + .25vw, .875rem)`. Homepage CTA text uses weight 800 on its secondary text link. Keep captions high contrast and allow wrap. |
| Tracking | Base tight −.02em, normal 0, wide .05em. Avoid forced uppercase and extra tracking in Devanagari. |
| Spacing | Base fluid ranges in px at a 16px root. 1: 4–6, 2: 8–12, 3: 12–16, 4: 16–24, 5: 20–32, 6: 24–40, 8: 32–48, 10: 40–64, 12: 48–80, 16: 64–96, 20: 80–128, 24: 96–160. Use the named `--space-*` roles to retain fluid interpolation. |
| Radii and border | Base sm 6–10px, md 12–20px, lg 16–28px, xl 24–36px, 2xl 32–48px, full 9999px. Shared dropdown radius .8rem. Typical shared border 1px. Base focus ring 3px with 2px offset. |
| Elevation | Base xs/sm/md/lg/xl use rose-tinted shadows `0 1px 2px`, `0 2px 4px`, `0 4px 12px`, `0 8px 24px`, `0 12px 48px` at .05/.08/.12/.16/.20 opacity. Shared dropdown uses `0 12px 30px rgb(40 23 29 / 14%)`. Use border and spacing for most grouping. |
| Motion | Base fast 150ms, base 300ms, slow 500ms, slower 800ms. Standard `cubic-bezier(.4, 0, .2, 1)`, ease-out `cubic-bezier(0, 0, .2, 1)`. Respect reduced motion, avoid smooth scrolling in that mode and keep tool motion stoppable. |
| Layout | Use §8 values and the contextual breakpoints in §12. Base target sizes are 44px minimum and 48px comfortable. |

Prefer semantic roles across themes. Work outward from final computed style when a base token and a foundation override both apply. As a practical check, compare copy, links, filled CTAs and control boundaries on both strong and soft surfaces. Log page-specific exceptions such as constrained portrait crops or printable worksheet geometry.

## 10. Component system

### 10.1 Inventory

- **Primitives** — Heading and body text, link, button, icon, image, label, input, select, textarea, checkbox and separator.
- **Composites** — Pathway card, clinician card, field with error, notice, disclosure, menu, accessibility panel, breadcrumb, gallery controls and filter result.
- **Patterns** — Shell, hero, related links, service listing, booking handoff, tool controls, check-in and print worksheet. Reuse the existing component or local pattern that owns the journey.

### 10.2 Component contracts

| Component / ownership | Anatomy and variants | Behaviour and states | Responsive and semantic contract | Acceptance |
|---|---|---|---|---|
| Shared shell / `Layout.astro`, `Shell.astro` | Emergency strip, contextual logo, desktop or mobile nav, accessibility, booking and footer | Announce menu expansion. Close on Escape or outside interaction where implemented and return focus. Mark current item where relevant. | Label each navigation landmark, preserve skip link and keep booking reachable before opening navigation. Use a single visible shared shell. | Keyboard traverses shell and exits menus. Header wraps or switches without covering content. |
| Button and link / shared CSS | Filled, outline and text variants. Optional decorative leading or trailing icon. | Default, hover, focus, press and applicable disabled/loading. Route navigation is an anchor. In-page action is a button. | Visible focus, descriptive text, suitable touch targets. Icon-only controls need an accessible name. | Every visible action works with its expected input and exposes the correct destination or state. |
| Pathway and resource card / home and list patterns | Heading, short explanation, optional icon and one primary destination | Keep default, hover and focus states aligned. For actions in the same card, use separate links. | No nested interaction, no fixed text height. Card labels should communicate destination independently. | At 320px, all labels and targets remain readable and tappable. |
| Clinician profile / Doctors and landing | Portrait, name, role, verified summary and appropriate action | Use approved photo or retain the text hierarchy if media fails. Combine jump links with stable IDs. | Doctors frame 3:4, landing portrait 96 × 120 CSS px. Test subject crop at both sizes. Heading and alt text convey identity. | Correct individual and role in both contexts, with media failure preserving content. |
| Breadcrumb and related links / build and source components | Labelled ordered trail, current item, contextual links and directory link | Stay usable with JavaScript off. Reflect editorial parent and preserve canonical destinations. | Can wrap to multiple lines. Keep normal focus order and meaningful label text. | Trail and BreadcrumbList agree, no broken references, no duplicate visible trail. |
| Disclosure and menu / native details or shell JS | Specific trigger label, icon cue and explicit controlled content | Native disclosure stays keyboard operable. Custom menu uses button state with Enter/Space and Escape behaviour. | Collapsed content leaves the tab sequence. Keep required urgent and primary contact actions visible. | Keyboard, pointer and touch can open, dismiss and continue in logical order. |
| Field and notice / booking and check-in | Persistent label, optional instruction, control, error and meaningful status | Validate on attempted progression or submission. Recheck corrected fields without repeated interruption. Focus an actionable field when blocked. | Associate hints/errors with controls and use status announcements where the result changes. One-column layout at narrow widths. | An invalid field names the correction. Unavailable vendor offers a working fallback. |
| Check-in review / `DevelopmentalCheckIn.astro` | Question, choices, progress, review, edit, print, optional save and share | Maintain branches and outcomes, including uncertain and lost-skill cases. Ask before reset. Show only applicable replies in review. | Use accessible form groups and status regions. Keep printable review independent of controls. | Every applicable answer appears, obsolete answers disappear and opt-out clears saved data. |
| Tool and media controls / tools and gallery JS | Named transport and navigation controls, supported settings and output area | Start, pause/stop, back and recover; gallery exposes unavailable image state. Stop media at user direction. | Keep focus and exit independent of animations. Supply reduced-motion behaviour, meaningful alt and persistent control names. | Exercise usable with keyboard. Missing media has a usable alternative or next item. |

## 11. Interaction and feedback

| State | User sees | Available action | Recovery / next step |
|---|---|---|---|
| Loading | Brief descriptive status on external form or media loading | Keep alternate contact or navigation available | Timeout must name the issue and show a usable fallback |
| Empty | Collection message that matches current filters | Clear filters or return to all items | Maintain a stable index or directory |
| Error | Inline field correction or service-level failure message | Correct field, retry or choose another channel | Preserve safe in-memory input where applicable. Announce blocked progression. |
| Success | Exact completed step, such as form available, draft opened, review ready or tool ended | Continue at the provider, print or exit | Appointment wording requires confirmed clinic evidence |
| Offline / unavailable | Offline or service-specific message | Use cached tool, retry or use telephone when available | Keep general navigation and direct contact readable |
| Unauthorized | No applicable public account state | Follow provider fallback if an external service denies access | Use phone or email. Record vendor configuration for follow-up. |

Use non-color cues for focus, selection, warning and error. Reserve assertive announcements for genuinely urgent interruptions. Keep animation short and interruptible. Respect reduced motion in scroll and tool behaviour. Focus anchors and return paths should account for sticky elements. Preserve normal link and browser behaviour where it already serves the task.

## 12. Responsive and adaptive design

| Viewport / context | Grid | Navigation | Layout changes | Content priority |
|---|---|---|---|---|
| Small, test at 320 and 390 CSS px | Single column when needed, wrapping rows | Mobile menu and direct booking | .875rem shared gutter at ≤600px. Collapse portrait/profile and reading sidebars as each template requires. | Route identity, essential action, contact, then imagery and detail |
| Medium, test at 768 and 900 CSS px | One or two columns based on content | Compact shell where desktop items do not fit | Doctors split becomes single column at ≤900px. Check tablet portrait and landscape. | Preserve discoverability and comfortable reading measure |
| Large, test at 1024 and 1440 CSS px | Two or more columns when meaningful | Desktop dropdown layout has a ≥1101px foundation rule | Keep widths bounded and use whitespace to clarify groups. Review 1024 as a transition case. | Show pathways clearly while limiting prose measure |

Home has local 480, 560 and 640px rules. Connected links stack at 640px and service pathways stack at 720px. These are component thresholds, so validate immediately above and below where the relevant styles change. Test touch, pointer and keyboard. At 200% text enlargement and 400% reflow, check every sticky region, focus position and horizontal overflow. Keep images responsive with intrinsic dimensions and purposeful photo crops. Run long-label and Hindi samples without truncation. Test both orientations with essential controls available.

## 13. Content and UX writing

- **Voice** — Direct, humane and specific. Describe options, likely process and how to ask for help. State limitations where they affect a decision.
- **Naming** — Use agreed brand descriptors, service terms and clinician names across UI, metadata and handoffs. Source spells Dr. Sana's surname both Firdous and Firdos. Owner confirmation is open.
- **Headings and CTAs** — H1 names the page or task. Use verbs such as “Call the clinic”, “Open appointment form”, “Open WhatsApp draft”, “Print worksheet” and “Get directions”. Avoid using “Book” to imply confirmed availability in explanatory copy.
- **Microcopy** — Explain why a field is required and when external navigation begins. Error copy identifies what the visitor can do next. Use an educational scope statement near check-in or tool outputs.
- **Hierarchy** — A short summary precedes detailed clinical wording and references. Prefer specific headings, short paragraphs, lists with parallel terms and labelled disclosures.
- **Localization** — Current shared layout uses `en-IN` and the shared translation widget is retired. A reviewed Hindi rollout may start with critical wayfinding. Complete equivalent pages, proper language attributes and approved scripts precede hreflang. Devanagari needs adequate line height and no imposed tracking.
- **Ownership** — Clinic approves names, qualifications, roles, fees, scope, hours, location and photos. A fluent reviewer and clinical reviewer approve translated clinical copy. Editorial content retains source and date attribution where available. Keep staging copy and unapproved placeholders out of public pages. Use a shorter verified section when evidence is missing.

## 14. Accessibility and inclusive design

Target WCAG 2.2 AA unless a stricter applicable requirement exists. Check 4.5:1 minimum for ordinary text, 3:1 for large text and relevant non-text contrast, and visible focus in every applicable theme. The base design uses 44px and 48px target sizes. Include a skip link, valid landmarks, logical heading order, visible labels, described errors and named dynamic controls. Preserve keyboard access with no unintended traps. Provide alternatives for meaningful images and media, and mark decorative images accordingly. Test screen-reader announcements for load, error and review. Verify fixed elements leave focused controls visible. Check 200% text resizing, 400% reflow and reduced motion. Use the repo browser and automated audits alongside manual keyboard and at least one assistive-technology check on each critical flow.

## 15. Trust, privacy and ethical UX

- **Identity and pricing** — Show approved names, professional roles and contact details. Distinguish the two clinics' source hours. Confirm a map pin and accessible arrival details before promising them. Use the fees route for verified information and explain variable cost or availability plainly.
- **Collection and consent** — State what the site or provider requests and why. Review embedded Google Form loading before and after consent. Verify third-party ownership, fields, permissions and retention. Test the location-specific Clarity opt-in. GA4/GTM appears on some templates while privacy copy describes analytics as future functionality. Reconcile actual loading, tag configuration and copy together.
- **Minimization** — Request the least information needed for contact. Keep check-in observations out of analytics and booking query strings. Review any values placed in external draft URLs. Avoid collecting records through general public enquiries.
- **Control** — Permit declining consent, choosing an alternative, leaving a draft, clearing saved observations and ending exercises. Explain any processing that follows after the visitor explicitly shares or submits.
- **Ethical boundaries** — Keep emergency assistance apart from routine requests. Avoid false urgency, hidden costs, forced consent, guarantees and unsupported clinical or training claims. The supplied campaign's shared-doctor wording requires owner approval.

## 16. Discoverability and performance

- **Metadata** — Give each indexable route a unique title, descriptive summary and clean absolute canonical. Use appropriate Open Graph and Twitter previews with approved imagery. Avoid indexing duplicate campaign variants.
- **Crawlability** — Align source robots directives, sitemap, generated breadcrumb schema and canonical targets. Validate JSON-LD using the shared business and schema components. Retain legacy alias behaviour and keep machine-readable summaries in sync.
- **Internal links** — Use descriptive anchors, usable direct links and the source editorial parent mapping. Confirm the built site directory excludes applicable noindex routes.
- **Candidate budgets** — Initial compressed JS ≤150 KB and initial transfer ≤700 KB excluding user-initiated embeds. Scope, measurement method and exceptions are TBD. Field goals at p75 where available are LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. This document records targets.
- **Loading** — Use WebP and existing size variants with dimensions and correct sizes. Prioritise the actual leading asset and lazy-load below the fold. Verify font request and fallback behaviour. Defer nonessential scripts and test vendor loading separately from page essentials.
- **Fallback** — Preserve server-rendered headings, links and contact on slow or failed networks. Keep image, iframe, 404 and offline fallback readable. Confirm offline support using a fresh and then a warmed cache.

## 17. Implementation handoff

| Concern | Repo ownership |
|---|---|
| Rendering and deployment | [Astro config](../astro.config.mjs), [package scripts](../package.json), [asset integration](../scripts/public-assets.mjs), [Actions workflow](../.github/workflows/publish-site.yml), [deployment guide](../DEPLOYMENT_GUIDE.md) |
| Route-to-template map | §4.2 pairs source routes with §7 design templates. [Editorial classification](../src/data/site-relationships.mjs) supplies parent rules. Shared page ownership varies by actual Astro import. |
| Tokens and generated assets | [Base](css/base.css), [foundation](css/site-foundation.css), [layout](css/layout.css), [components](css/components.css) and route overrides. Edit source and regenerate minified counterparts. |
| Component and content inputs | [Layout](../src/layouts/Layout.astro), [components](../src/components), [business config](../src/config/business.ts), [Aasha content](../src/data/aasha.json), neurodevelopment content and article pages. Source-authored content plus generated indexes. No CMS is established in this workflow. |
| Integrations and data | External Google Form, WhatsApp, location Clarity option and local check-in persistence. Use the behavioural boundaries in §§6 and 15. [Privacy page](../src/pages/privacy.astro) and [check-in notes](../docs/AASHA-CHECK-IN.md) are review sources. |
| Analytics | Audit existing GA4/GTM before adding or changing events. Candidate purposes are aggregate route discovery, contact intent and fallback errors. Event approval and defaults are TBD. Exclude names, identifiers, health or training form content, answers and message bodies. |
| Hosting roles | GitHub Actions publishes static output. [Worker](../worker.js), [_headers](../_headers), [_redirects](../_redirects) and [optional Wrangler site config](../wrangler.site.toml) have host-specific responsibilities. Verify live routing separately. |

| Web asset | Use and treatment |
|---|---|
| [Mind Grace rose SVG](images/mind-grace-clinic-logo-pink.svg) and [full lockup](images/mind-grace-clinic-logo-full-with-clinicname.webp) | Preserve proportions and verify legibility on actual light/dark surfaces. |
| [Aasha WebP mark](images/Aasha_early_intervention_logo.webp) | Hub and Aasha footer identity. Preserve proportions. Hub contains the image on white. |
| [Dr. Anita Sharma portrait](images/dr-anita-sharma-personal-photo.webp) | Existing 480, 768 and 1200 variants support responsive use. Verify current crop and permission before new placements. |
| [Dr. Sana Firdous portrait](images/dr-sana-firdous-personal-photo.webp) | Source WebP is 1122 × 1402. Used on Doctors and landing. Aasha leadership currently presents her in text. |
| [Reception photograph](images/mind-grace-entry-n-reception.webp) | Clinic imagery referenced in shared schema. Facility photo permissions and future crops require owner confirmation. |
| Learning, gallery and institute assets | Review purpose, attribution, copyright and implied endorsement before new use. Confirm rights and license records for externally sourced artwork, icons and fonts. |

Keep dependencies and features scoped to actual journeys. The build copies the entire assets directory, including this specification. Keep detailed vendor identifiers, personal data and internal credentials out of it.

## 18. Validation and definition of done

- [ ] All approved routes and journeys are reachable from suitable entry points.
- [ ] Adult booking, Aasha enquiry and academic handoffs pass primary, interrupted and fallback cases.
- [ ] Clinical, operational and training claims and all public contact details have owner evidence.
- [ ] Shared components and semantic tokens work in light, dark and high contrast.
- [ ] Layouts pass at 320, 390, 768, 1024 and 1440 CSS px and with zoom, long labels and multiple input methods.
- [ ] Loading, empty, error, success and offline states are covered where applicable.
- [ ] Browser, keyboard, reduced-motion and manual assistive-technology checks are complete.
- [ ] Performance budgets and privacy requirements are checked using representative pages and synthetic enquiries.
- [ ] No unapproved placeholders, dead controls or misleading outcomes appear in public output.
- [ ] Deviations, ownership and unresolved issues are recorded before release.

Run `npm run check:docs` for documentation, `npm run typecheck` and `npm test` for source checks, and `npm run build:ci` before inspecting final static HTML. Then use the browser smoke and accessibility scripts on a preview. The previously reproduced local Astro build stops while parsing `src/data/neurodevelopment-longform.ts` near line 140. Built-page, browser, production and performance checks remain open.

## 19. Decision log and open questions

| ID | Decision / question | Rationale and evidence needed | Status | Owner | Date |
|---|---|---|---|---|---|
| D-001 | Preserve the existing four-path home and clean URLs | Source hero and pathway links plus route classification | Documented baseline | TBD | 11 Dec 2026 |
| D-002 | Which Aasha accents and status pairs should become shared tokens? | Contrast, actual screens and approved brand palette | Open | TBD | TBD |
| D-003 | Restore a passing production build | Resolve parser error and verify generated release output | Open | TBD | TBD |
| D-004 | Does booking consent prevent an actual request to Google? | Network trace, form configuration and verified failure paths | Open | TBD | TBD |
| D-005 | Reconcile analytics copy with template scripts and production tags | Inventory GA4/GTM, consent, Clarity and vendor access | Open | TBD | TBD |
| D-006 | Confirm clinic facts, role wording and clinician spelling | Clinic-approved records, map pin, contact checks and approved photo usage | Open | TBD | TBD |
| D-007 | Approve bilingual scope and mapping | Reviewed copy, equivalent destinations and localization QA | Open | TBD | TBD |
| D-008 | Confirm campaign claims and any additional service routes | Shared-doctor wording, experience, ratings and service scope need approval | Open | TBD | TBD |
| D-009 | Define performance, enquiry-metric and accessibility evidence owners | Measured baseline, approved event scope and results from actual devices | Open | TBD | TBD |

## 20. References and related specifications

- **Product requirements** — Supplied `design-updated.md` brief. Approved owner requirements and original campaign asset set are TBD.
- **Technical architecture** — [README](../README.md), [deployment guide](../DEPLOYMENT_GUIDE.md), [structured data ownership](../docs/STRUCTURED_DATA.md), [static relationships](../docs/SITE-RELATIONSHIPS.md).
- **Content inventory** — §4.2, [Aasha content notes](../docs/AASHA-CONTENT.md), [question matrix](../docs/AASHA-QUESTION-MATRIX.md), [learning collection](../docs/NEURODEVELOPMENT-CONTENT.md) and [blog publishing](../scripts/BLOG-PUBLISHING.md).
- **Brand assets / design files** — §17, [CSS foundation](css/site-foundation.css) and [images](images). An approved external design system file is TBD.
- **Research and usability evidence** — Historical [browser review](../docs/browser-review-2026-10-21.md) and [accessibility review](../docs/accessibility-review-2026-10-22.md). Current production and usability evidence is TBD.
- **Test plan** — §18, [responsive shell checks](../docs/responsive-shell.md), [check-in tests](../tests/developmental-check-in.test.mjs), [routing tests](../tests/worker-routing.test.mjs) and [browser smoke](../scripts/browser-smoke.mjs).
