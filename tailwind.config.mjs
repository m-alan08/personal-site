export default {
  theme: {
    extend: {
      maxWidth: { reading: "var(--measure)" },
      fontFamily: {
        sans: ["var(--font-body)"],
        display: ["var(--font-heading)"],
        mono: ["var(--font-label)"],
      },
      fontSize: {
        display: [
          "var(--text-hero)",
          {
            lineHeight: "var(--leading-hero)",
            letterSpacing: "var(--tracking-hero)",
            fontWeight: "500",
          },
        ],
        h1: [
          "var(--text-hero)",
          {
            lineHeight: "var(--leading-hero)",
            letterSpacing: "var(--tracking-hero)",
            fontWeight: "500",
          },
        ],
        h2: ["var(--text-heading)", { lineHeight: "var(--leading-heading)" }],
        h3: ["var(--text-heading)", { lineHeight: "var(--leading-heading)" }],
        body: ["var(--text-body)", { lineHeight: "var(--leading-body)" }],
        small: ["var(--text-body)", { lineHeight: "var(--leading-body)" }],
        copy: ["var(--text-body)", { lineHeight: "var(--leading-body)" }],
        "copy-lg": ["var(--text-body)", { lineHeight: "var(--leading-body)" }],
        sm: ["var(--text-body)", { lineHeight: "var(--leading-body)" }],
        data: ["var(--text-data)", { lineHeight: "var(--leading-body)" }],
        label: [
          "var(--text-label)",
          {
            lineHeight: "var(--leading-label)",
            letterSpacing: "var(--tracking-label)",
            fontWeight: "400",
          },
        ],
        eyebrow: [
          "var(--text-label)",
          {
            lineHeight: "var(--leading-label)",
            letterSpacing: "var(--tracking-label)",
            fontWeight: "400",
          },
        ],
        "projects-title": [
          "var(--text-projects-title)",
          {
            lineHeight: "var(--leading-projects-title)",
            letterSpacing: "var(--tracking-hero)",
            fontWeight: "500",
          },
        ],
      },
      spacing: {
        "section-compact": "clamp(2.5rem, 2rem + 2vw, 3.5rem)",
        "section-normal": "clamp(3.5rem, 3rem + 1.5vw, 4rem)",
        "section-spacious": "clamp(4.5rem, 3rem + 5vw, 7rem)",
      },
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        raised: "var(--raised)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        line: "var(--line)",
        hairline: "var(--hairline)",
        control: "var(--control)",
        accent: "var(--accent)",
        underline: "var(--underline)",
        glow: "rgb(var(--glow) / <alpha-value>)",
        "chart-blue": "var(--chart-blue)",
        "chart-gold": "var(--chart-gold)",
        paper: "var(--paper)",
        "paper-ink": "var(--paper-ink)",
      },
      keyframes: {
        arrive: {
          from: { opacity: "0", transform: "translateY(-12px)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: { arrive: "arrive 900ms ease-out" },
    },
  },
};
