import { Badge, Panel, PanelTitle, Table, Th } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { returnBook } from "@/lib/actions/library";
import { formatTaka, toBn } from "@/lib/bn";
import { bnDate } from "@/lib/dates";
import { daysLate, FINE_PER_DAY } from "@/lib/data/library";

type Loan = { id: string; issuedOn: string; dueOn: string; book: string; author: string | null; code: string; student: string; classLevel: number };

export function IssuedBooks({ loans, today }: { loans: Loan[]; today: string }) {
  return (
    <Panel className="flex flex-col">
      <PanelTitle>ইস্যু করা বই ({toBn(loans.length)})</PanelTitle>
      {loans.length === 0 ? (
        <p className="text-muted">এখন কোনো বই ইস্যু করা নেই।</p>
      ) : (
        <Table minWidth={760}>
          <thead>
            <tr>
              <Th className="w-[28%]">বই</Th>
              <Th className="w-[22%]">শিক্ষার্থী</Th>
              <Th className="w-[11%]">ইস্যু</Th>
              <Th className="w-[11%]">ফেরত</Th>
              <Th className="w-[14%]">অবস্থা</Th>
              <Th className="w-[14%]">
                <span className="sr-only">কাজ</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {loans.map((b) => {
              const late = daysLate(b.dueOn, today);
              const status = late > 0 ? { tone: "danger" as const, text: `${toBn(late)} দিন দেরি` } : b.dueOn === today ? { tone: "warn" as const, text: "আজ ফেরত" } : { tone: "success" as const, text: "সময় আছে" };
              return (
                <tr key={b.id}>
                  <th scope="row">
                    <div className="font-semibold">{b.book}</div>
                    <div className="text-[13px] font-normal text-muted">
                      {b.author ?? "—"} · {b.code}
                    </div>
                  </th>
                  <td>
                    {b.student} ({CLASS_LABELS[b.classLevel - 1]})
                  </td>
                  <td>{bnDate(b.issuedOn, false)}</td>
                  <td>{bnDate(b.dueOn, false)}</td>
                  <td>
                    <Badge tone={status.tone}>{status.text}</Badge>
                  </td>
                  <td className="text-right!">
                    <form action={returnBook.bind(null, b.id)}>
                      <button type="submit" className="min-h-9 rounded-[10px] border border-line-strong bg-white px-3 text-[13px] font-semibold">
                        ফেরত নিন{late > 0 ? ` (${formatTaka(late * FINE_PER_DAY)})` : ""}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Panel>
  );
}
