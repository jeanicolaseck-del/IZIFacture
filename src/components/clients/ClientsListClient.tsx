"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { deleteClientAction } from "@/app/(app)/clients/actions";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { formatFCFA } from "@/lib/money";
import type { Client, Invoice } from "@/types";

interface ClientsListClientProps {
  clients: Client[];
  invoices: Invoice[];
}

const PAGE_SIZE = 8;

export function ClientsListClient({
  clients,
  invoices,
}: ClientsListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [modalOpen, setModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (searchParams.get("nouveau") === "1") {
      setEditingClient(null);
      setModalOpen(true);
    }
  }, [searchParams]);
  const [editingClient, setEditingClient] = React.useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = React.useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const clientStatsMap = React.useMemo(() => {
    const map = new Map<string, { count: number; totalDue: number; totalBilled: number }>();
    for (const inv of invoices) {
      if (inv.effectiveStatus === "cancelled") continue;
      const entry = map.get(inv.clientId) ?? {
        count: 0,
        totalDue: 0,
        totalBilled: 0,
      };
      entry.count += 1;
      if (inv.status !== "draft") {
        entry.totalBilled += inv.total;
        entry.totalDue += inv.balanceDue;
      }
      map.set(inv.clientId, entry);
    }
    return map;
  }, [invoices]);

  const filteredClients = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  React.useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedClients = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredClients.slice(start, start + PAGE_SIZE);
  }, [filteredClients, safePage]);

  const startItem = filteredClients.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, filteredClients.length);

  function openCreate() {
    setEditingClient(null);
    setModalOpen(true);
  }

  function openEdit(client: Client) {
    setEditingClient(client);
    setModalOpen(true);
  }

  async function confirmDelete() {
    if (!deletingClient) return;
    setIsDeleting(true);
    const res = await deleteClientAction(deletingClient.id);
    setIsDeleting(false);

    if (!res.ok) {
      showToast(res.error, "error");
      setDeletingClient(null);
      return;
    }

    showToast(`Client "${deletingClient.name}" supprimé.`, "success");
    setDeletingClient(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Clients
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Gérez votre répertoire clients, coordonnées et soldes en FCFA.
        </p>
      </div>

      {/* Main Clients Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="w-full sm:max-w-sm">
            <Input
              id="clients-search"
              name="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, email, téléphone, ville..."
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              aria-label="Rechercher un client"
            />
          </div>
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {filteredClients.length} client{filteredClients.length > 1 ? "s" : ""}
          </span>
        </div>

        {filteredClients.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-5 w-5" aria-hidden="true" />}
              title="Aucun client trouvé"
              description={
                search
                  ? "Aucun client ne correspond à votre recherche."
                  : "Ajoutez votre premier client pour commencer à facturer."
              }
              action={
                search ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSearch("")}
                  >
                    Effacer la recherche
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={openCreate}
                    leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  >
                    Ajouter un client
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Client</TableHead>
                    <TableHead>Coordonnées</TableHead>
                    <TableHead className="hidden lg:table-cell">Adresse</TableHead>
                    <TableHead className="text-right">Factures</TableHead>
                    <TableHead className="text-right">Solde dû</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedClients.map((client) => {
                    const stats = clientStatsMap.get(client.id) ?? {
                      count: 0,
                      totalDue: 0,
                      totalBilled: 0,
                    };
                    return (
                      <TableRow key={client.id}>
                        <TableCell>
                          <p className="font-semibold text-ink">{client.name}</p>
                          <p className="text-[11px] text-ink-muted lg:hidden">
                            {[client.city, client.country].filter(Boolean).join(", ")}
                          </p>
                          {client.taxId ? (
                            <p className="text-[11px] text-ink-subtle">
                              {client.taxId}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-0.5 text-xs">
                            <p className="text-ink-label">{client.email || "—"}</p>
                            <p className="text-ink-muted tabular-nums">
                              {client.phone || "—"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="text-xs">
                            <p className="text-ink-label">
                              {client.address || "—"}
                            </p>
                            <p className="text-ink-muted">
                              {[client.city, client.country]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums font-medium text-ink">
                          {stats.count}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <span className="font-semibold text-ink tabular-nums">
                            {formatFCFA(stats.totalDue)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(client)}
                              aria-label={`Modifier ${client.name}`}
                              leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                            >
                              Modifier
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingClient(client)}
                              aria-label={`Supprimer ${client.name}`}
                              className="text-status-overdueText hover:bg-status-overdueBg hover:text-status-overdueText"
                              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                            >
                              Supprimer
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-line md:hidden">
              {paginatedClients.map((client) => {
                const stats = clientStatsMap.get(client.id) ?? {
                  count: 0,
                  totalDue: 0,
                  totalBilled: 0,
                };
                return (
                  <div key={client.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {client.name}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {stats.count} facture{stats.count > 1 ? "s" : ""} · Dû :{" "}
                          <span className="font-medium text-ink tabular-nums">
                            {formatFCFA(stats.totalDue)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-ink-label">
                      {client.email ? (
                        <p className="flex items-center gap-1.5 truncate">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                          <span className="truncate">{client.email}</span>
                        </p>
                      ) : null}
                      {client.phone ? (
                        <p className="flex items-center gap-1.5 tabular-nums">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                          <span>{client.phone}</span>
                        </p>
                      ) : null}
                      {client.address || client.city ? (
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                          <span className="truncate">
                            {[client.address, client.city, client.country]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => openEdit(client)}
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Modifier
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeletingClient(client)}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Pagination Footer */}
            <div className="flex flex-col gap-3 border-t border-line bg-surface-subtle px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-xs text-ink-muted tabular-nums">
                Affichage <span className="font-medium text-ink">{startItem}–{endItem}</span> sur{" "}
                <span className="font-medium text-ink">{filteredClients.length}</span> clients
                {" · "}Page {safePage} / {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  Précédent
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Suivant
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <ClientFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          if (searchParams.get("nouveau") === "1") {
            router.replace("/clients");
          }
        }}
        client={editingClient}
        onSaved={() => router.refresh()}
      />

      <ConfirmDialog
        open={Boolean(deletingClient)}
        onClose={() => setDeletingClient(null)}
        onConfirm={confirmDelete}
        title="Supprimer ce client ?"
        description={`Voulez-vous supprimer "${
          deletingClient?.name ?? ""
        }" ? Si ce client possède des factures déjà émises ou payées, la suppression sera refusée.`}
        confirmLabel="Supprimer"
        isLoading={isDeleting}
      />
    </div>
  );
}
