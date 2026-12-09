/** Shows the emailed link in development, where emails are only written to the API log. */
export default function DevLink({ href, label }: { href: string | null | undefined; label: string }) {
  if (!href) return null;

  return (
    <div className="ac-dev">
      Development only: <a href={href}>{label}</a>
    </div>
  );
}
