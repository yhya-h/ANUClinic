type Props = { isOpen: boolean; opensAt: string; closesAt: string };

/** Explains the evening booking window when it is closed. Shows nothing while it is open. */
export default function BookingWindowNotice({ isOpen, opensAt, closesAt }: Props) {
  if (isOpen) return null;
  return (
    <div className="notice" role="status">
      <strong>Booking opens at {opensAt}.</strong> Appointments can be booked, changed or cancelled between {opensAt} and{" "}
      {closesAt} only. You can look at the free times now.
    </div>
  );
}
