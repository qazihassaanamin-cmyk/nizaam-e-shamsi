# NIZAAM-E-SHAMSI (نِظَامِ شَمْسِی)

**Explore Beyond Your World.**  
A browser-based, voice-first, touch-friendly 3D Solar System explorer with astronomy learning built in.

## Documentation

- [Complete Project Handbook](MASTER-HANDBOOK.md) — product vision, plain-language technical concepts, requirements, education design, architecture, 3D scene, voice and gestures, accessibility, privacy, performance, testing, roadmap, collaboration, deployment and risks.
- [AI Coding Prompts](AI-CODING-PROMPTS.md) — sequential implementation prompts, master coding rules, phase checklists and demo script.
- [Research References](RESEARCH-REFERENCES.md) — official technical and astronomy references.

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

Read the handbook first. Give the AI coding assistant one prompt at a time from [AI-CODING-PROMPTS.md](AI-CODING-PROMPTS.md). After every phase inspect the live browser preview, run lint/typecheck/build, complete the phase checklist, and commit the working result before moving on.

## Status

This repository currently contains the project documentation foundation. It is not a claim that the application has already been implemented.

Start with [the complete handbook](MASTER-HANDBOOK.md), then use prompt 01.
