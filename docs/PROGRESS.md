# SkillBridge Frontend Progress Tracker

## Prompts & Milestones (F0 to F28)

| Number  | Name                                                      | Status   | Date       | Notes                                                                                |
| :------ | :-------------------------------------------------------- | :------- | :--------- | :----------------------------------------------------------------------------------- |
| **F0**  | Bootstrap and project rules                               | **Done** | 2026-10-26 | Vite + React 18 skeleton initialized, dependencies configured, memory files created. |
| **F1**  | Design system and base components                         | **Done** | 2026-10-27 | Tokens in tokens.css, 23 accessible UI primitives with keyboard support & jest-axe compliance, /dev/ui showcase. |
| **F2**  | App shell, API client, auth and mocks                     | Pending  |            |                                                                                      |
| **F3**  | Scroll engine (Lenis, GSAP and ScrollTrigger)             | Pending  |            |                                                                                      |
| **F4**  | Asset manifest, placeholders and media components         | Pending  |            |                                                                                      |
| **F5**  | Asset processor and checker                               | Pending  |            |                                                                                      |
| **F6**  | Landing shell, scene system and hero (S0)                 | Pending  |            |                                                                                      |
| **F7**  | Scene S1, The Gap                                         | Pending  |            |                                                                                      |
| **F8**  | Scene S2, Join and 100 SkillCoins                         | Pending  |            |                                                                                      |
| **F9**  | Scene S3, See exactly why you match                       | Pending  |            |                                                                                      |
| **F10** | Scene S4, The Scope Clarity Card                          | Pending  |            |                                                                                      |
| **F11** | Scene S5, Do the work and keep the streak                 | Pending  |            |                                                                                      |
| **F12** | Scene S6, Both sides review, neither sees first           | Pending  |            |                                                                                      |
| **F13** | Scene S7, The Impact Passport                             | Pending  |            |                                                                                      |
| **F14** | Scene S8, Spend coins, unlock more                        | Pending  |            |                                                                                      |
| **F15** | Scene S9, Build your bridge (finish) and footer           | Pending  |            |                                                                                      |
| **F16** | Landing quality pass (performance, mobile, accessibility) | Pending  |            |                                                                                      |
| **F17** | Auth screens and wallet chip                              | Pending  |            |                                                                                      |
| **F18** | Task discovery and detail                                 | Pending  |            |                                                                                      |
| **F19** | Student profile and skills                                | Pending  |            |                                                                                      |
| **F20** | Student dashboard, streak and notifications               | Pending  |            |                                                                                      |
| **F21** | Student work flow (submit, revise, feedback)              | Pending  |            |                                                                                      |
| **F22** | Requester screens                                         | Pending  |            |                                                                                      |
| **F23** | Admin console                                             | Pending  |            |                                                                                      |
| **F24** | Impact Passport page                                      | Pending  |            |                                                                                      |
| **F25** | Premium screens                                           | Pending  |            |                                                                                      |
| **F26** | Chatbot widget                                            | Pending  |            |                                                                                      |
| **F27** | Static, legal and trust pages                             | Pending  |            |                                                                                      |
| **F28** | Final QA and deployment                                   | Pending  |            |                                                                                      |

---

## Decisions

1. **Vite + React 18 + JavaScript JSX**:
   - Standardized on React 18 (`react@18.3.1`) and Vite with JSX as specified in the project stack rules.
2. **GSAP Plugins & SplitText**:
   - `gsap` includes `ScrollTrigger` and `Flip` natively under standard GSAP terms.
   - `SplitText` is a commercial Club GreenSock plugin requiring a proprietary license/token; per project specification, we implement an accessible, zero-dependency custom text splitter (`src/lib/gsap/splitText.js`) that creates accessible split tokens (`aria-hidden` spans with full text screen-reader parent).
3. **Smooth Scroll & Animation**:
   - Lenis (`lenis`) handles smooth scrolling and will be synchronised with GSAP's ticker.
   - Strict `prefers-reduced-motion` compliance will disable Lenis and unpin all scene timelines into static layouts.
4. **Color Tokens & Design Tokens**:
   - Exact brand colors defined in CSS variables and Tailwind tokens:
     - `ink`: `#0B1F1D`
     - `teal`: `#0F766E`
     - `teal-soft`: `#CCFBF1`
     - `sand`: `#FAF7F2`
     - `amber`: `#F59E0B`
     - `leaf`: `#16A34A`
     - `text`: `#1F2937`
     - `muted`: `#6B7280`
     - `danger`: `#DC2626`
   - Self-hosted variable fonts via `@fontsource-variable/fraunces` and `@fontsource-variable/dm-sans`.
5. **No Feature Code in F0**:
   - Skeleton files, configuration, directory hierarchy, memory files, and placeholder scripts only.

---

## Known Gaps

1. **Asset Manifest & Story Media (`public/story/manifest.json`)**:
   - Story assets and sequences are not yet populated; placeholder system will be introduced in F1.
2. **Mock API Handlers**:
   - MSW service worker and handlers will be implemented in F13.
3. **Playwright Browser Binaries**:
   - Playwright test runner configured; browser installation (`npx playwright install`) can be executed as needed before E2E runs.
