export default function ErrorAlert({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;

  return (
    <div className="ac-alert ac-alert-error" role="alert">
      {errors.map((message, i) => (
        <div key={i}>{message}</div>
      ))}
    </div>
  );
}
