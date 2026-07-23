import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { EscrowTimeline } from "@/components/EscrowTimeline";
import { Button, Card, Divider, Screen, SummaryRow, Title } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";
import type { Invoice } from "@/store/finance";

export default function InvoiceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { business } = useAuth();
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  const load = async () => {
    if (!business) return;
    const all = await api.get<Invoice[]>(`/invoices/${business.address}`);
    setInvoice(all.find((i) => i.id === Number(id)) ?? null);
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [id, business]);

  if (!business || !invoice) return <Screen scroll={false}><View /></Screen>;

  const isBuyer = invoice.buyer === business.address;

  const confirmDelivery = async () => {
    await api.post(`/invoices/${invoice.id}/confirm`);
    load();
  };

  const raiseDispute = async () => {
    const res = await api.post<{ dispute_id: number }>(
      `/invoices/${invoice.id}/dispute?raised_by=${business.address}`,
    );
    router.push({ pathname: "/app/dispute", params: { id: res.dispute_id, invoiceId: invoice.id } });
  };

  return (
    <Screen>
      <Title>INV-{String(invoice.id).padStart(3, "0")}</Title>
      <EscrowTimeline status={invoice.status} />

      <Card>
        <SummaryRow label="Amount" value={`$${invoice.amount.toLocaleString()}`} />
        <SummaryRow label="Advance rate" value={`${invoice.advance_rate}%`} />
        <SummaryRow label="Advanced" value={`$${invoice.advance.toLocaleString()}`} accent />
        <SummaryRow label="Holdback in escrow" value={`$${invoice.holdback.toLocaleString()}`} />
        <SummaryRow label="Collateral locked" value={`$${invoice.collateral.toLocaleString()}`} />
        <SummaryRow label="Fee (2%)" value={`$${invoice.fee.toLocaleString()}`} />
        <Divider />
        <SummaryRow
          label="Deadline"
          value={new Date(invoice.deadline * 1000).toLocaleDateString()}
        />
        <SummaryRow label="Status" value={invoice.status} />
      </Card>

      {invoice.description ? (
        <Text className="text-muted text-sm mt-4">{invoice.description}</Text>
      ) : null}

      {isBuyer && invoice.status === "advanced" && (
        <Button variant="gradient" icon="check" label="Confirm Delivery" onPress={confirmDelivery} />
      )}
      {["advanced", "delivered"].includes(invoice.status) && (
        <Button icon="alert-triangle" label="Raise Dispute" variant="danger" onPress={raiseDispute} />
      )}
    </Screen>
  );
}
