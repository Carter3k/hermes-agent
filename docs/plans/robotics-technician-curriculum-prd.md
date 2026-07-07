# PRD: Robotics & Automation Technician Curriculum App ("Forge")

**Status:** Draft v1.0
**Date:** 2026-07-07
**Audience:** AI coding implementer (Fable 5) + product owner
**Format:** Spec-driven (Spec Kit / Kiro-style PRP) — outcomes, scope boundaries, constraints, prior decisions, task breakdown, verification criteria

---

## 1. Goal & Why

### 1.1 Vision

A project-first, AI-tutored learning app that takes one motivated career-changer
from zero to hireable robotics/automation technician — and makes every
competency **legible to an employer**. The product's north-star output is not
"course completed"; it is a body of verified, displayable evidence: portfolio
artifacts, skill claims phrased in the language hiring managers search for,
and certification-aligned checkpoints.

### 1.2 Why now (prior decisions from research)

- BLS median for electro-mechanical/mechatronics technicians: **$70,760
  (May 2024)**, top decile >$109,580 — a large step up from service-industry
  wages. PLC-programmer median ~$78k; robotics-engineer median ~$157k.
- Job postings consistently demand: PLC programming (ladder logic, structured
  text), electrical troubleshooting, schematics, motors/drives, sensors,
  pneumatics/hydraulics, HMI, LOTO safety — increasingly plus ROS 2, Python,
  C++. Brand keywords that appear in postings: Allen-Bradley/Rockwell,
  Siemens, FANUC, ABB, KUKA, Universal Robots.
- No existing platform blends industrial controls + software robotics,
  project-first, with AI tutoring. Vendor programs are hardware-gated and
  siloed; MOOCs are simulation-only and passive.
- **Decision (product owner, 2026-07-07):** the curriculum and app are
  explicitly tailored so that everything the learner does converts into
  *skills displayable to an employer*. This is the primary design constraint;
  where pedagogy and employer-legibility conflict, employer-legibility wins.

### 1.3 Success definition

The app succeeds when the learner can hand an employer three things:

1. A **public portfolio** (web page + GitHub repos) of tiered hardware/software
   builds, each with photos/video, code, wiring diagrams, and a written
   engineering narrative.
2. A **verified skills transcript** — a list of competency claims phrased in
   job-posting vocabulary (e.g. "Ladder logic — programmed and simulated a
   3-station sorting cell, OpenPLC, IEC 61131-3"), each claim backed by a
   linked, auto-graded or checklist-verified artifact.
3. A **certification-aligned record** showing which vendor-credential
   competencies (FANUC CERT, Siemens SMSCP L1–L2, UR Academy) the learner has
   covered, so vendor certs can be completed quickly at an authorized center.

---

## 2. Scope & Non-Goals

### 2.1 In scope (v1 — personal tool)

- Single-user (the product owner) learning app: curriculum engine, progress
  and mastery tracking, AI tutor, project submission + verification,
  employer-facing skill transcript and portfolio generator.
- Curriculum content for Tiers 0–2 authored at launch (safety, mechatronics,
  PLC basics); Tiers 3–6 represented in the content model as stubs with
  learning objectives only.
- Content-as-data: all tiers/modules/projects/assessments editable without
  code changes.
- Local-first: runs on the learner's machine; no accounts service required.

### 2.2 Explicit non-goals (v1)

- **NOT** a multi-tenant SaaS. No auth beyond a local profile. Architecture
  must not preclude multi-user later (see NFR-4), but no multi-user features
  are built.
- **NOT** a certification issuer. The app maps to vendor-cert competencies; it
  never claims to grant FANUC/Siemens/UR credentials.
- **NOT** a video-course platform. Content is text, diagrams, checklists,
  simulator exercises, and build instructions; external videos are linked,
  not hosted.
- **NOT** a robotics simulator. The app orchestrates and grades external
  simulators (OpenPLC, Webots, Gazebo); it does not implement simulation.
- **NOT** a job board or application tracker.

### 2.3 Scope boundaries the implementer must not cross

- Do not invent curriculum content beyond what the content files provide;
  render what exists, and fail loudly on malformed content.
- Do not add cloud dependencies for core flows. The only network-required
  features are the AI tutor (LLM API) and portfolio publish (git push /
  static hosting).
- Safety gating (Section 5, FR-SAFE) is non-negotiable and may not be made
  skippable by configuration.

---

## 3. Personas & User Stories

### 3.1 Persona

**Zach, career-changer.** Working a service job; no formal engineering
background; has access to a community makerspace (3D printers, laser cutter,
soldering, basic electronics bench); comfortable with computers; budget-
conscious (per-project BOM under ~$100 until Tier 4); goal is a
robotics/automation technician job in 12–18 months. Secondary audience is a
future hiring manager who will spend <3 minutes scanning the portfolio.

### 3.2 User stories with acceptance criteria

**US-1 — See the road.**
As a learner, I want a visible map of tiers → modules → projects → skills so
I always know where I am and what each step earns me in employer terms.

- GIVEN a fresh profile, WHEN I open the app, THEN I see the full tier map
  with my position, and every module displays the employer-facing skill
  claims it unlocks (not just its topic name).
- GIVEN a locked module, WHEN I inspect it, THEN I see exactly which
  prerequisites (mastery checkpoints, safety checkoffs) block it.

**US-2 — Learn by building.**
As a learner, I want each module to drive toward a physical or simulated
build with clear checkpoints, so I accumulate portfolio artifacts instead of
watch-time.

- GIVEN an active module, WHEN I complete its lesson steps, THEN the module's
  project brief unlocks, including BOM, fabrication files list, wiring
  diagram, and the verification checklist I will be graded against.
- GIVEN a project brief, WHEN I view it, THEN the exact portfolio artifact it
  produces (title, evidence types, skill claims) is stated up front.

**US-3 — Get tutored, not answered.**
As a learner, I want an AI tutor that diagnoses my misunderstanding and asks
guiding questions, so I build real troubleshooting skill (the #1 posted job
duty).

- GIVEN a wrong answer on a checkpoint, WHEN I ask the tutor, THEN it
  responds with a diagnostic question or a reasoning-process hint — never the
  final answer on the first turn.
- GIVEN three consecutive failed attempts, WHEN the tutor intervenes, THEN it
  may walk the full solution while flagging the concept for spaced review.

**US-4 — Prove it.**
As a learner, I want project submissions verified (auto-graded where
possible, structured checklist otherwise), so each skill claim on my
transcript is evidence-backed, not self-asserted.

- GIVEN a simulator project (e.g. OpenPLC sorting cell), WHEN I submit, THEN
  the app runs the grading harness and records pass/fail per criterion with
  logs attached.
- GIVEN a physical build, WHEN I submit photos/video + the structured
  self-report checklist, THEN the submission is stored with all evidence, the
  tutor reviews it against the rubric, and any safety-relevant criterion
  requires explicit affirmative confirmation.
- GIVEN a passed submission, WHEN I view my transcript, THEN the new skill
  claims appear with links to the evidence.

**US-5 — Show an employer.**
As a learner, I want a one-command portfolio + skills-transcript export, so I
can put a URL on my resume that a hiring manager can scan in 3 minutes.

- GIVEN at least one verified project, WHEN I run "publish portfolio", THEN
  the app generates a static site: landing page (skills summary, cert
  alignment), one page per project (narrative, media, code links), and a
  printable one-page skills transcript (PDF/markdown).
- GIVEN my transcript, WHEN I export "resume bullets", THEN each verified
  skill claim renders as an ATS-friendly bullet using job-posting vocabulary
  (e.g. "Programmed ladder logic and structured text (IEC 61131-3) for a
  simulated 3-station sorting cell; verified by automated test harness").
- GIVEN an unverified/self-asserted item, WHEN the portfolio renders, THEN it
  is visibly labeled "in progress" — the transcript never inflates.

**US-6 — Stay safe.**
As a learner using real machines, I want safety gating I cannot skip.

- GIVEN a module involving a makerspace machine or hazard class (laser, CNC,
  soldering, LiPo, mains/industrial voltage), WHEN I try to open its build
  phase, THEN the corresponding safety checkoff must be completed first, and
  no configuration can bypass it.

**US-7 — Adapt to me.**
As a learner, I want mastery-based progression and spaced review so I don't
advance on shaky foundations.

- GIVEN a mastery checkpoint below threshold, WHEN I attempt to advance,
  THEN the next module stays locked and the app prescribes targeted practice.
- GIVEN previously-passed concepts, WHEN their review interval lapses, THEN
  retrieval prompts appear in my daily queue.

---

## 4. The Employer-Facing Skills Layer (core differentiator)

This layer is the product's spine. Everything else exists to feed it.

### 4.1 Skill taxonomy

A curated graph of **Skill** nodes, each carrying:

- `id`, `name` (internal), `display_claim` (employer-facing phrasing),
- `posting_keywords[]` — the literal strings recruiters/ATS search
  (e.g. "Ladder Logic", "Allen-Bradley", "PLC troubleshooting", "ROS 2",
  "lockout/tagout", "schematic reading", "HMI", "pneumatics"),
- `cert_mappings[]` — which vendor-cert competency it corresponds to
  (FANUC CERT level/unit, Siemens SMSCP level/module, UR Academy module),
- `evidence_policy` — what counts as verification (auto-grade, checklist +
  media, tutor rubric review),
- `prereq_skill_ids[]`.

The v1 taxonomy is seeded from the job-posting demand data in the research:
PLC/ladder logic/structured text, electrical troubleshooting, schematic and
ladder-diagram reading, motors & drives, sensors, pneumatics/hydraulics
(theory in v1), HMI basics, LOTO/safety, soldering, digital fabrication
(3D printing, laser cutting), microcontroller programming (Arduino/ESP32),
motor drivers/PWM, and (stubs for later tiers) teach-pendant programming,
ROS 2, computer vision, SLAM/Nav2.

### 4.2 Evidence & verification

Every skill claim on the transcript must link ≥1 **verified** submission.
Verification tiers, strongest first:

1. **Auto-graded** — simulator/code harness result (deterministic).
2. **Rubric-verified** — media + structured checklist reviewed by the AI
   tutor against a rubric, with the rubric outcome stored.
3. **Self-attested** — allowed to exist but always rendered as
   "in progress / self-reported", never as a verified claim.

### 4.3 Outputs

- **Skills transcript** — grouped by employer category (Controls & PLC,
  Electrical, Mechanical/Fabrication, Software, Safety), each claim with
  date, evidence link, verification tier, and cert mapping.
- **Portfolio site** — static HTML, no server; publishable to GitHub Pages.
- **Resume bullet export** — markdown list, one bullet per verified claim,
  keyword-loaded, quantified where the evidence supports it.
- **Cert-readiness report** — per vendor credential, % of mapped
  competencies verified, with the gap list.

---

## 5. Functional Requirements (dependency-ordered phases)

Phases are strictly ordered; each is independently testable and shippable.

### Phase 1 — Content engine & tier map (FR-CONTENT, FR-MAP)

- FR-CONTENT-1: Load curriculum from versioned content files (YAML/JSON,
  schema-validated) — tiers, modules, lessons, projects, checkpoints, skills,
  safety checkoffs. Malformed content fails validation with a precise error;
  the app never renders partial/guessed content.
- FR-CONTENT-2: Content hot-reload in dev mode; content version recorded on
  every learner event for reproducibility.
- FR-MAP-1: Render tier map with lock states derived from prerequisites
  (mastery + safety). Each module surfaces its unlockable skill claims.

### Phase 2 — Progress & mastery model (FR-MASTERY)

- FR-MASTERY-1: Event-sourced learner record — every answer, submission, and
  checkoff is an immutable event; current state is a projection.
- FR-MASTERY-2: Per-skill mastery estimate updated on checkpoint events
  (Bayesian Knowledge Tracing-style: p(known) with learn/slip/guess params
  from content; defaults acceptable, params content-tunable).
- FR-MASTERY-3: Threshold gating (default 0.85, content-overridable) blocks
  module advancement; prescribes the weakest prerequisite skills as practice.
- FR-MASTERY-4: Spaced review queue (SM-2-style intervals, content-tunable)
  over passed concepts.

### Phase 3 — Safety gating (FR-SAFE)

- FR-SAFE-1: Hazard classes (laser, CNC/rotating, 3D-print/thermal-fume,
  resin, soldering, LiPo, electrical) defined in content; each build phase
  declares its classes.
- FR-SAFE-2: A checkoff is a per-class quiz (100% required) + affirmative
  confirmation of the machine-specific protocol (PPE, ventilation, material
  restrictions, no-unattended-operation, LOTO where applicable).
- FR-SAFE-3: No API, config flag, or content field can waive FR-SAFE-2.
  Checkoffs expire (default 12 months) and re-gate on expiry.

### Phase 4 — Project submission & verification (FR-VERIFY)

- FR-VERIFY-1: Submission = project id + evidence bundle (files, media,
  checklist responses, simulator artifacts) stored content-addressed.
- FR-VERIFY-2: Auto-grade runners are pluggable per project type. v1 runners:
  (a) Arduino/ESP32 code lint+compile check, (b) OpenPLC program test
  harness (given input sequences, assert output states), (c) generic
  script-based runner (project supplies a grading script; app sandboxes and
  runs it, records pass/fail per criterion + logs).
- FR-VERIFY-3: Rubric review flow — tutor evaluates evidence against the
  project rubric, produces per-criterion verdicts + feedback; learner can
  contest once with added evidence; final verdict recorded either way.
- FR-VERIFY-4: Passing verification atomically grants the project's skill
  claims at the earned verification tier.

### Phase 5 — AI tutor (FR-TUTOR) — full spec in Section 7

### Phase 6 — Employer outputs (FR-EMPLOYER)

- FR-EMPLOYER-1: Skills transcript view + markdown/PDF export per §4.3.
- FR-EMPLOYER-2: Static portfolio generator (templated, no client-side
  framework required; must score ≥90 Lighthouse accessibility) + one-command
  publish to a git remote (GitHub Pages layout).
- FR-EMPLOYER-3: Resume bullet exporter with keyword coverage report ("your
  verified claims cover N of the top-20 posting keywords; gaps: X, Y").
- FR-EMPLOYER-4: Cert-readiness report per §4.3.

### Phase 7 — Daily loop & polish (FR-LOOP)

- FR-LOOP-1: "Today" view: review queue + current module next-step + any
  expiring safety checkoffs.
- FR-LOOP-2: Streak/consistency stats (private; never on the portfolio).

---

## 6. Data Model (minimum viable entities)

```
Learner        { id, name, created_at, settings }
Skill          { id, name, display_claim, posting_keywords[], cert_mappings[],
                 evidence_policy, prereq_skill_ids[] }
Tier           { id, ordinal, title, summary, module_ids[] }
Module         { id, tier_id, title, objectives[], lesson_ids[], project_id?,
                 checkpoint_ids[], unlock_requirements{mastery{}, safety[]},
                 skill_ids[] }
Lesson         { id, module_id, body_ref, concept_ids[] }
Checkpoint     { id, module_id, items[{prompt_ref, skill_id, bkt_params?}] }
Project        { id, module_id, brief_ref, bom[], fabrication_files[],
                 hazard_classes[], rubric[{criterion, skill_id,
                 verification: auto|rubric|attest, grader_ref?}],
                 artifact_spec{title, evidence_types[]} }
SafetyCheckoff { id, hazard_class, quiz_ref, protocol_ref, expiry_months }
Event          { id, learner_id, ts, type, payload, content_version }
                 // types: answer, submission, verdict, checkoff, publish...
MasteryState   { learner_id, skill_id, p_known, last_update_event_id }   // projection
Submission     { id, project_id, ts, evidence[{type, hash, path}],
                 checklist{}, status, verdicts[{criterion, pass, notes,
                 grader: auto|tutor, log_ref?}] }
SkillClaim     { learner_id, skill_id, tier: auto|rubric|attest,
                 evidence_submission_ids[], granted_at }                 // projection
```

Storage: single-file SQLite (mirrors host-repo convention), content files in
a `content/` tree under version control. Projections rebuildable from events.

## 7. AI Tutor Spec (FR-TUTOR)

- **Model access:** provider-agnostic LLM client; default Anthropic API;
  key from env; graceful offline degradation (tutor unavailable ≠ app
  unusable — all non-tutor flows work offline).
- **Socratic guardrails (system-prompt enforced + output-checked):**
  1. First response to a struggling learner must be a diagnostic question or
     a reasoning-process observation, never the final answer.
  2. Escalation ladder: probe → conceptual hint → worked partial → full
     solution (only after 3 failed attempts or explicit learner request),
     and a full solution always flags the concept into the review queue.
  3. Feedback targets the reasoning process (per deliberate-practice
     evidence), citing the learner's actual submission content.
- **Safety escalation:** if learner input suggests a hazardous situation or
  ambiguous hardware step (mains wiring, LiPo damage, laser materials), the
  tutor must stop tutoring, surface the relevant safety protocol, and
  recommend human/makerspace-staff review. These triggers are content-defined
  patterns plus model judgment; the conservative action always wins.
- **Rubric review mode:** structured tool-style output — per-criterion
  verdict + evidence citation + feedback; verdicts without cited evidence are
  rejected by the app and re-requested.
- **Evaluation:** a fixture suite of ≥30 transcripts (struggling learner,
  answer-seeking learner, safety-adjacent query, rubric review) with
  expected-behavior assertions (no first-turn answers; safety triggers fire;
  rubric outputs parse). Run in CI against recorded/replayed LLM responses;
  live smoke test optional.

## 8. Content Model & Authoring

- Content lives in `content/` as YAML + markdown refs, schema-validated
  (JSON Schema) in CI and at load.
- **v1 authored content:** Tier 0 (safety + electrical foundations, enclosure
  project), Tier 1 (ESP32 mechatronics, obstacle-avoiding robot car project),
  Tier 2 (PLC fundamentals with OpenPLC, simulated sorting-cell project +
  pneumatics theory). Tiers 3–6 ship as objective-only stubs with skill and
  cert mappings so the map, transcript, and cert-readiness views render the
  full journey.
- Every project's rubric criteria map 1:1 to skill ids; CI fails if a project
  grants a skill no rubric criterion verifies.

## 9. Non-Functional Requirements

- **NFR-1 Local-first:** all core flows offline; only tutor + publish need
  network. No telemetry.
- **NFR-2 Privacy:** learner data stays on-device; the *only* outbound
  learner data is (a) tutor prompts and (b) explicitly published portfolio
  content. Publishing shows a preview and requires confirmation.
- **NFR-3 Durability:** event log is append-only; export/import of the full
  learner record as a single archive.
- **NFR-4 Multi-user readiness (architecture only):** all queries scoped by
  learner_id; no global singletons for learner state; content separate from
  learner data.
- **NFR-5 Performance:** cold start <2s; any view <200ms on a mid-range
  laptop; grading runners may be async with visible status.
- **NFR-6 Testability:** every FR has automated tests; grading runners have
  golden-file tests; tutor has the fixture suite (§7).

## 10. Validation Loop (per-phase acceptance)

| Phase | Ships when |
|---|---|
| 1 | Content schema + validator + tier map render; malformed-content tests pass; Tier 0–2 content loads |
| 2 | Mastery gating demonstrably blocks/unblocks against scripted event sequences; review queue schedules correctly across simulated clock |
| 3 | Safety gate cannot be bypassed by any config/API path (negative tests required); expiry re-gates |
| 4 | OpenPLC + Arduino runners grade golden submissions correctly (pass and fail cases); rubric flow round-trips |
| 5 | Tutor fixture suite green; guardrail negative tests (answer-seeking prompts) pass |
| 6 | Portfolio publishes to a local static dir with a11y ≥90; transcript/bullets/cert-report exports match golden files; unverified claims visibly labeled |
| 7 | Today view integrates queues; full e2e: fresh profile → Tier 0 module → project submission → verified claim → published portfolio |

## 11. Implementation Blueprint (constraints, not prescriptions)

- **Stack:** implementer's choice within: Python or TypeScript core; SQLite
  storage; web UI served locally (no Electron requirement); static-site
  portfolio output with zero required client JS.
- **Prior decisions binding on the implementer:**
  1. Employer-legibility is the tiebreaker for all design disputes.
  2. Content-as-data from day one; no curriculum text in code.
  3. Event-sourced learner record; projections rebuildable.
  4. Safety gating is structurally unbypassable.
  5. Verification tiers are honest — the UI never blurs attested into
     verified.
- **Known pitfalls:** don't couple grading runners to the app process
  (sandbox them); don't let the tutor grade without citing evidence; don't
  hardcode BKT params; don't render locked content (leaks answer keys);
  keep media originals out of the portfolio build (transcode/resize on
  publish).

## 12. Milestones

1. **M1 (Phase 1):** content engine + map — the journey is visible.
2. **M2 (Phases 2–3):** mastery + safety — progression is earned and safe.
3. **M3 (Phase 4):** verification — evidence pipeline works end-to-end.
4. **M4 (Phase 5):** tutor — learning loop complete.
5. **M5 (Phase 6):** employer outputs — the product's point: transcript,
   portfolio, bullets, cert-readiness.
6. **M6 (Phase 7):** daily loop; full e2e acceptance run.

Each milestone ends with its validation-loop row green and a tagged release.

---

## Appendix A — Curriculum tier summary (content spec source)

| Tier | Focus | Anchor project (portfolio artifact) | Headline skill claims |
|---|---|---|---|
| 0 | Safety + electrical foundations | Laser-cut/3D-printed enclosure w/ sensor-LED circuit | Shop safety & PPE, DC circuits, multimeter, soldering, schematic reading |
| 1 | Microcontrollers & mechatronics | ESP32 obstacle-avoiding robot car | Embedded C/Arduino, PWM, motor drivers, sensors (ultrasonic/IMU), wiring |
| 2 | Industrial controls I | Simulated 3-station sorting cell (OpenPLC) + pneumatic demo | Ladder logic, structured text (IEC 61131-3), I/O, HMI basics, pneumatics theory, LOTO |
| 3 | Robot arm programming (stub) | 3D-printed multi-DOF arm pick-and-place | Teach-pendant workflow, kinematics, ROBOGUIDE/PolyScope sim |
| 4 | ROS 2 (stub) | Diff-drive robot in Gazebo + micro-ROS on ESP32 | Linux, Python/C++, ROS 2, URDF, simulation |
| 5 | Perception & navigation (stub) | Lidar robot: SLAM + Nav2 autonomous nav | OpenCV, sensor fusion, SLAM, Nav2 |
| 6 | Physical AI capstone (stub) | Vision-guided cell blending PLC + ROS 2 + ML | Sim-to-real, Isaac Sim, digital twin, systems integration |

Cert alignment: Tier 2 ↔ Siemens SMSCP L1 / FANUC operator; Tier 3 ↔ FANUC
CERT technician / UR Academy core; Tiers 4–5 ↔ UR application track + ARM
Institute endorsement criteria.
