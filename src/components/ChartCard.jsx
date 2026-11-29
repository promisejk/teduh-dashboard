import { motion } from "motion/react";

/*
  The white card every chart sits in. Consulting layout: the business
  question as a small label, an action title that states the takeaway,
  then a one-line insight with the numbers behind it.
  The card fades and rises in once, the first time it scrolls into view.
*/
export default function ChartCard({ id, question, title, insight, filtered, note, children }) {
  return (
    <motion.section
      id={id}
      className="rounded-tile bg-white p-6 shadow-soft sm:p-8"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-blue">{question}</p>
      <h2 className="mt-2 max-w-3xl text-2xl font-bold tracking-tight text-ink sm:text-[1.7rem] sm:leading-tight">
        {title}
      </h2>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-body">
        {insight}
        <span className="ml-1 whitespace-nowrap text-xs text-grey-1">
          {filtered ? "· Insight based on all posts, chart shows your filters" : "· Across all posts"}
        </span>
      </p>
      <div className="mt-6">{children}</div>
      {note && <p className="mt-4 text-xs text-grey-1">{note}</p>}
    </motion.section>
  );
}
