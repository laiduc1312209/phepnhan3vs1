---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: / (single page — student drill + teacher setup)

Mode: **Operate** (a child completes a drill; a teacher configures it). Code-led.

Audience and job: lớp 3 students solving 3-digit × 1-digit multiplication, on a projector, laptop, or phone, with no adult explaining the screen. The teacher sets count and problems, copies one link, and receives the marks in Discord.

Primary action: **Kiểm tra** (submit an answer) / **Bắt đầu** (start a run) / **Tạo link cho học sinh** (teacher).

Constraints: static files, no backend; config travels in the URL fragment; audio synthesised with Web Audio; Vietnamese only; results post from the student's browser to the teacher's webhook, which is therefore visible to anyone holding the link.

## Direction contract

THESIS: The drill is a **bảng con** held up to the teacher — the answer is chalk, the mark is chalk, clearing is an eraser. Refuse the pastel card-grid quiz with a mascot, badge row, and confetti burst.

OWN-WORLD: Deep green slate ground with dust haze and eraser ghosts, pine frame at the page edge, chalk-white type carrying grain, gold-star and coral-cross as the only state colours, blue chalk for links. Controls are chalk-filled blocks with a dusty edge, never glass or soft-halo. Display voice Shantell Sans at chalk scale; UI voice Be Vietnam Pro.

STORY: A child types their name, answers ten problems, sees a tick or a cross the instant they submit, and leaves on a graded board that names the ones to practise; the teacher's Discord channel receives the mark line without anyone copying a number.

FIRST VIEWPORT: Full-viewport slate inside a pine frame. Top bar 60px: wordmark left, "Làm bài / Cô giáo" tabs and two sound toggles right. Work area centred on a chalk rule: "Câu 1 / 10" with a tally of chalk ticks, then the equation at clamp(2.75rem, 11vw, 6.5rem) with the answer slot chalk-underlined, then the keypad, then the gold Kiểm tra key. On the gate the same board holds "Ai đang làm bài?", one big name field, and the gold Bắt đầu key.

FORM: position 3 of the grounded list (vở ô ly → phiếu bài tập → bảng con & phấn); seed:5926df41180faadb.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
