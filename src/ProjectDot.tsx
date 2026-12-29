export function ProjectDot({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="fl-dot"
      style={{
        backgroundColor: [
          "#c74771",
          "#0f907c",
          "#7059bd",
          "#277cc5",
          "#cb8432",
          "#9050c7",
          "#749632",
        ][Array.from(name).reduce((n, c) => ((n * 31) % 997) + c.charCodeAt(0), 0) % 7],
      }}
    />
  );
}
