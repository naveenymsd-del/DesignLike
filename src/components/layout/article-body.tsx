/** Renders paragraph blocks; a block starting with "## " becomes a subheading. */
export function ArticleBody({ blocks }: { blocks: string[] }) {
  return (
    <div className="prose-dl text-[1.05rem] leading-[1.75]">
      {blocks.map((b, i) =>
        b.startsWith("## ") ? (
          <h2 key={i}>{b.slice(3)}</h2>
        ) : b.startsWith("### ") ? (
          <h3 key={i}>{b.slice(4)}</h3>
        ) : (
          <p key={i}>{b}</p>
        ),
      )}
    </div>
  );
}
