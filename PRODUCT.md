# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: one static page, no build step (`index.html` + `styles.css` + `app.js`), because the teacher's whole distribution model is "send a link" — no server, no install, no login. Assumed, not confirmed by the requester; a subagent ran the brief without an interview round.

## Users

**Học sinh tiểu học (lớp 3, 8–9 tuổi)** practising "nhân số có ba chữ số với số có một chữ số" on a classroom projector, a school laptop, a home PC, or a phone held in two hands. They type their name, answer a run of problems one at a time, and want to know immediately whether they were right. Reading fluency is low and attention is short: instructions must be one line, controls big, feedback loud and kind.

**Giáo viên** setting the exercise up minutes before class: chooses how many problems, either lets the app generate them or types a fixed list, copies one link to the class, and wants every student's result to land in a Discord channel without collecting anything by hand.

## Product Purpose

A ready-in-five-seconds multiplication drill that a teacher can hand to a class as a single link and whose results come back automatically. Success is a student finishing a set without needing an adult to explain the screen, and the teacher seeing the class's accuracy in Discord afterwards.

## Positioning

No accounts, no backend, no app store: the entire exercise — problem set, count, and delivery target — travels inside the link's hash fragment, so a teacher configures once and the class starts instantly. Scoring returns through a Discord webhook the teacher pastes in, so "collect the marks" costs nobody a spreadsheet.

## Operating Context

- Set up on a teacher's computer or phone; run on whatever the students have.
- Used in a computer lab, on a projector while the class answers on paper-then-screen, or at home.
- Vietnamese interface; Vietnamese primary maths notation (dấu ×, "Đ" / "S" grading culture, gold star stickers, red teacher's pen).
- Audio is expected: instant right/wrong sound plus background music, both mutable.
- A run is short — five to twenty problems — and ends with a score the student shows or the app sends.

## Capabilities and Constraints

Confirmed:

- Student enters a name before starting.
- Number of problems is chosen by the teacher (and adjustable).
- Problems are either random (3-digit × 1-digit) or a teacher-supplied list.
- Each answer gets immediate correct/incorrect feedback with a sound effect.
- Background music with a mute control.
- Playful interface suited to primary-school students.
- One link to share with students.
- A summary of each student's score is posted to a Discord webhook.

Constraints and assumptions (labelled, not confirmed):

- **Static hosting only** — no server can store the class list, so the link carries the configuration in its fragment and results are posted straight from the student's browser to the teacher's webhook.
- **The webhook URL is visible to anyone holding the link.** The app must say so and recommend a dedicated channel webhook.
- **Audio must be synthesised in the browser** (Web Audio), because the page ships with no media files and must not depend on sample URLs.
- **No student personal data beyond a display name** is collected; the name is what appears in Discord.
- Undecided: whether a class needs a shared "room code" with a live scoreboard (would require a backend).

## Brand Commitments

Name: **Bảng Con** (the small slate a Vietnamese primary pupil writes on); tagline "toán nhân · lớp 3". Tone: a friendly Vietnamese exercise book, not a corporate edtech product. Vietnamese throughout, warm and a little silly, never baby-talk. No English UI strings.

## Evidence on Hand

No existing assets, copy, logo, or student data exist. The requester supplied the feature list only; the visual world, the sample problem sets, and all interface copy are authored in this build and must not claim real adoption, real students, or real results.

## Product Principles

1. **A child must be able to start alone.** One name field, one big button, zero explanation needed.
2. **Grading is immediate and generous.** Every answer is answered at once, and a wrong answer is a shrug, never a scolding.
3. **The teacher's setup is one screen and one link.** Nothing that requires an account, an install, or a second tool.
4. **Sound is part of the interface**, so it must always be controllable and never block the task.
5. **The results belong to the teacher**, delivered where they already look, with the least data necessary.

## Accessibility & Inclusion

Large type and touch targets sized for 8–9-year-olds on a shared screen; keyboard-answerable (Enter to submit); feedback carried by colour, icon, and text, never colour alone; all motion and sound have a reduce/mute path; contrast held at body-text level on the paper ground.
