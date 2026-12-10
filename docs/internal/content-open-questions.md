# Content: open questions for Alan

Content lives in `src/content/profile.ts`, `src/content/site.ts`, `src/data/links.ts`, and `src/data/projects.ts`. The resume is `public/resume.pdf`.

## Answered by Alan on November 10, 2026

- Email: show both `alanmozhoor@gmail.com` and `amozhoor7@gatech.edu`.
- X series: link the profile only for now.
- Ari AI: Alan is CTO. Link the demo. Contribution details come from his resume.
- Omen AI / ZeroDay Arena: removed from the site.
- Ascent: Alan is a founder. His resume lists "Ascent Math (joinascentmath.com), Co-Founder & Head of Engineering, May 2026 to present", which the site uses. The aerospace bio on `ascentskillz/ascentskillz` is not used.
- Robot arm project: do not link the team repository yet.
- vla-finetuning-scaling: keep on the site.
- Resume: supplied by Alan and added as `public/resume.pdf`, phone number included, as Alan confirmed. Experience entries for The Pert Group LLC and Georgia Southern University come from it.
- Degree: show "Mathematics and Computer Science", as Alan asked, not the resume's "Mathematics & Computing".
- Resume metrics for Ascent Math and The Pert Group are shown on the site, as Alan asked. They are self-reported on his resume.

## Answered by Alan on November 11, 2026

- Hero statement: keep option 1 from `docs/internal/copy-options.md`.
- Availability: keep "Open to research collaborations and robotics machine learning roles."
- Ari AI node count: keep "10-node" as written on the site.
- Ari AI HackATL event: no event label on the Ari AI card. HackATL stays in the case study text and the experience entry.

## Still open

- quantrl-fetch: the resume says QAT sweeps are in progress, but the README reports them done. The site follows the README.
- X series: add post or thread URLs when available.
- Robot arm project: add the repository link when Alan approves.
- LinkedIn: `https://www.linkedin.com/in/alan-mozhoor/`, from GitHub social accounts and the resume.
- Constellation: the AUC figures (0.73 baseline, 0.82 logistic regression) are not in the public README or `ml/README.md`. Its case study shows a status band instead of a key result until there is a public source to link.
- Robot arm project: no result exists yet, so its case study shows a status band. Add a key result when SGS against uniform resets has a held-out number Alan approves.

## Currently exploring (p10-exploring)

The Currently exploring section in `src/data/exploring.ts` has two threads: world action models, and agentic orchestration over learned policies. Both `readings` lists are empty on purpose, and the site shows no reading list until they have entries. Nothing was recalled or guessed.

- Readings: please send the papers you are reading for each thread. For each one, give the title, authors, year, a public URL, and a one-line note on why you are reading it (as a question or direction, not a result).
- Co-authors: before anything goes public, please confirm with your co-authors which of these threads, directions and readings may be shown on the site.
- Status for thread 2: it is set to "Reading" because your description did not name a status. Change it to "Looking for gaps" or "Sketching" if either fits better.
- Removed research interests not covered by the two threads, listed so you can restore any of them:
  - "Independent projects and public notes, not published research." (the section note)
  - RL: "Reinforcement learning for robotics. Goal-conditioned off-policy methods such as SAC with HER for manipulation, plus online RL post-training after imitation learning to win back performance lost to quantization or limited fine-tuning."
  - VLA: "Vision-language-action models. How pretrained VLA policies such as SmolVLA and pi0 adapt to new tasks from a few demonstrations, and which parts of the model to fine-tune or freeze."
  - Efficiency: "Efficient, hardware-aware policies. Quantization, smaller architectures and inference cost, judged by closed-loop behavior within the memory, latency and precision limits of microcontrollers and FPGAs." Thread 1's "Cut computational cost" direction covers part of this, not the microcontroller and FPGA detail.

## Overnight audit (November 15, 2026)

- Experience: keep the timeline chart above the list, or remove it so the list stands alone? PR #58 removed it and was closed without merging.
- Home page: "What I'm working on" and About's "Currently" both say the quantization sweeps are done and that you are CTO of Ari AI. Keep both, or drop one? The Agentic orchestration card also repeats the hero intro sentence word for word. Answered: Alan chose to remove About's "Currently" box.
- Share images: move them to Soria and Instrument Serif to match the site, or keep Geist? Soria has no hyphen, so titles with hyphens would need a fallback.
- Design notes: add the portrait glow from PR #90 as a seventh allowed glow location? Answered: yes, added as the seventh.

## Failure-Aware Robot Control (December 5, 2026)

- Home page: the project is first, and Selected projects now shows four equal cards in a two-column grid. The first card no longer gets the accent color on its headline number, so no card is styled differently. Confirm the four-card layout, or say which project should leave the home page to keep three.
- Release: v1.0.0 is published with the runtime bundle, SHA-256 sums and two numerical figures. The site links the release page but does not host or embed any of its files. The repository README on `main` still says no V1 release is published; that sentence is out of date.
- Figures: the site draws its own charts from the published numbers instead of using the release PNGs. The two release figures could replace or join them; they are covered by the owner grant in `release/notes/MODEL_WEIGHTS_LICENSE.md`.
- Robot footage: withheld in the repository pending third-party Fetch mesh clearance. Nothing rendered is on the site.
- Reproducibility: the 72-table reproduction ran on the same machine and account as the original results. The site says so. An independent-machine run would let the site drop that caveat.

## Multi-page restructure (December 5, 2026)

- Home page copy is drafted from the site's own data and Alan's draft. Please confirm each current-work line is still accurate: the SmolVLA post-training pipeline (status "teacher pipeline built; distillation next"), the VLA fine-tuning study (status "environment setup"), Ari AI CTO and Ascent Math co-founder (both "present" on the resume). The quantrl-fetch roadmap still lists post-training as next; the home page describes quantrl-fetch as earlier work and does not say whether that phase is active.
- Project titles: the request called the projects "Failure-Aware Hierarchical Robot Control", "Quantization-Aware Reinforcement Learning" and "SmolVLA Post-Training". The site keeps the existing titles ("Failure-Aware Robot Control", "Quantization-aware RL for robotic arm control", "Robot arm vision policy: RL post-training") until Alan confirms a rename. Slugs are unchanged either way.
- Writing: the page lists the X series and the public project write-ups. No individual X post URLs are on file, so no dated posts are listed. Reading threads in `src/data/exploring.ts` are not shown as writing.
- Previously list: uses resume entries (The Pert Group, Georgia Southern University) and Constellation. Ascent Math is described as current, not previous.

## Ascent Math project (December 2026)

- The Ascent Math project uses only facts already on the site or resume: co-founded with Adam Issac in May 2026, operations software for scheduling, customer records, lead intake and automated follow-ups, 85% of administrative work automated, and 3x month over month growth to 100+ students. Please confirm.
- The Ascent Math website hero says 30+ students tutored, while the resume says the platform grew to 100+ students. Which number should the site use, and do they count different things?
- The technology stack for the Ascent Math operations software is not listed anywhere, so the case study leaves the stack out. Add it to `technology` if you want it shown.
- The site recording shows the summer math prep banner that is live on joinascentmath.com today.

## Live arm policy project (h2-hero-robot-project)

- Role: the new `live-arm-policy` project says "I built it alone: the export script, the TypeScript network, the fitted arm model and the page." Please confirm or reword.
- Placement: it sits third in Robotics research, after QuantRL-Fetch. Move it if you want it elsewhere.
