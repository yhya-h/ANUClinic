import { ArrowRightIcon } from "@/components/Icons";

type Props = { loading: boolean; idle: string; busy: string };

export default function SubmitButton({ loading, idle, busy }: Props) {
  return (
    <button type="submit" className="ac-button" disabled={loading}>
      {loading ? busy : idle}
      {!loading && <ArrowRightIcon />}
    </button>
  );
}
