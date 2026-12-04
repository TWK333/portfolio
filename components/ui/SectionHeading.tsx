type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  headingId: string;
  description?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  headingId,
  description,
  className = "",
}: SectionHeadingProps) {
  return (
    <header className={className}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="reveal" id={headingId}>
        {title}
      </h2>
      {description ? (
        <p className="section-kicker reveal">{description}</p>
      ) : null}
    </header>
  );
}
