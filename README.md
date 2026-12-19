# NIZAAM-E-SHAMSI (نِظَامِ شَمْسِی)

**Explore Beyond Your World.**  
A browser-based, voice-first, touch-friendly 3D Solar System explorer with astronomy learning built in.

## Documentation

- [Complete Project Handbook](MASTER-HANDBOOK.md) — product vision, architecture, education design, 3D scene, voice and gestures, performance, testing, collaboration, deployment and risks.
- [Research References](RESEARCH-REFERENCES.md) — official technical and astronomy references.
- [Complete Documentation Pack (ZIP)](NIZAAM-E-SHAMSI-documentation-pack.zip) — structured `docs/`, sequential `prompts/`, and GitHub pull-request template.
- [Documentation Start Here](docs/00-START-HERE.md) — phase rules, plain-language concepts and team workflow.
- [AI Coding Prompt Sequence](prompts/00-MASTER-PROMPT.md) — give coding assistants one prompt at a time.

## Product principles

1. Explore first; learn through the interaction.
2. Mouse, touch, keyboard and visible controls always work without microphone or camera permissions.
3. Label scale simplifications honestly; do not imply a compressed diagram is physically to scale.
4. Build in small tested phases and keep the local preview working.
5. The MVP must not depend on a paid AI API, account, database or backend.
6. Mobile is a first-class experience.

## Planned stack

React + TypeScript + Vite, Three.js via React Three Fiber, Drei, Lucide React, browser Speech Synthesis, optional speech recognition, and optional later-stage MediaPipe hand tracking. Verify dependency version compatibility before installing.

## Build rule

Read the documentation first. Use `prompts/` sequentially. After every phase inspect the live browser preview, run lint/typecheck/build, complete the phase checklist, and commit the working result before moving on.

## Status

This repository begins with the project documentation. It is not a claim that the application has already been implemented.

See [the complete handbook](MASTER-HANDBOOK.md) to begin.
