import { notFound } from "next/navigation";
import { getAccount } from "@/lib/data-accounts";
import { TwinSimulator } from "@/components/account/TwinSimulator";

export default function TwinPage({ params }: { params: { id: string } }) {
  const a = getAccount(params.id);
  if (!a) notFound();
  return <TwinSimulator twin={a.twin} borrowerName={a.borrowerName} />;
}
