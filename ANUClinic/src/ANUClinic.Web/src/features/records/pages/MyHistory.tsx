import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { useFetch } from "@/hooks/useFetch";
import EntryList from "../components/EntryList";
import { myHistory } from "../api";

export default function MyHistory() {
  const history = useFetch(myHistory, "mine");

  return (
    <>
      <PageHeader title="My medical history" subtitle="Records your doctors wrote after each visit." />
      <section className="panel">
        <ErrorAlert errors={history.error} />
        {history.loading && !history.data ? <p className="empty">Loading…</p> : <EntryList entries={history.data ?? []} />}
      </section>
    </>
  );
}
