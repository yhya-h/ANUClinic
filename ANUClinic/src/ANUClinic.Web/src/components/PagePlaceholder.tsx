type Props = { title: string; todo: string };

/** Temporary body for pages that are scaffolded but not built yet. Delete once every page is real. */
export default function PagePlaceholder({ title, todo }: Props) {
  return (
    <section>
      <h1>{title}</h1>
      <p className="todo">TODO: {todo}</p>
    </section>
  );
}
