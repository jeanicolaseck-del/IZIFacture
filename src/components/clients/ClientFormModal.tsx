"use client";

import * as React from "react";
import { Building2, Mail, MapPin, Phone, User } from "lucide-react";
import { upsertClientAction } from "@/app/(app)/clients/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { Client } from "@/types";

interface ClientFormModalProps {
  open: boolean;
  onClose: () => void;
  client?: Client | null;
  onSaved: (savedClient: Client) => void;
}

export function ClientFormModal({
  open,
  onClose,
  client,
  onSaved,
}: ClientFormModalProps) {
  const { showToast } = useToast();
  const isEditing = Boolean(client);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [city, setCity] = React.useState("Dakar");
  const [country, setCountry] = React.useState("Sénégal");
  const [taxId, setTaxId] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (client) {
      setName(client.name);
      setEmail(client.email);
      setPhone(client.phone);
      setAddress(client.address);
      setCity(client.city);
      setCountry(client.country);
      setTaxId(client.taxId ?? "");
    } else {
      setName("");
      setEmail("");
      setPhone("+221 ");
      setAddress("");
      setCity("Dakar");
      setCountry("Sénégal");
      setTaxId("");
    }
  }, [open, client]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Le nom du client est obligatoire.");
      return;
    }

    setIsSaving(true);
    const res = await upsertClientAction({
      id: client?.id,
      name,
      email,
      phone,
      address,
      city,
      country,
      taxId,
    });
    setIsSaving(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    showToast(
      isEditing
        ? "Fiche client mise à jour."
        : "Client ajouté avec succès.",
      "success"
    );
    onSaved(res.client);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Modifier le client" : "Nouveau client"}
      description={
        isEditing
          ? "Mettez à jour les coordonnées de ce client."
          : "Ajoutez un client pour le facturer rapidement en FCFA."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg ? (
          <div
            role="alert"
            className="rounded-md border border-status-overdueBorder bg-status-overdueBg px-3 py-2 text-xs font-medium text-status-overdueText"
          >
            {errorMsg}
          </div>
        ) : null}

        <div>
          <label
            htmlFor="client-name"
            className="mb-1.5 block text-xs font-medium text-ink-label"
          >
            Nom / Raison sociale *
          </label>
          <Input
            id="client-name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Teranga Tech SARL"
            leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="client-email"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Email
            </label>
            <Input
              id="client-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@entreprise.sn"
              leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div>
            <label
              htmlFor="client-phone"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Téléphone
            </label>
            <Input
              id="client-phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+221 77 000 00 00"
              leftIcon={<Phone className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="client-address"
            className="mb-1.5 block text-xs font-medium text-ink-label"
          >
            Adresse
          </label>
          <Input
            id="client-address"
            name="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Ex: Immeuble Fayçal, Almadies"
            leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="client-city"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Ville
            </label>
            <Input
              id="client-city"
              name="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Dakar / Abidjan"
            />
          </div>

          <div>
            <label
              htmlFor="client-country"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Pays
            </label>
            <Input
              id="client-country"
              name="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Sénégal / Côte d'Ivoire"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="client-tax-id"
            className="mb-1.5 block text-xs font-medium text-ink-label"
          >
            NINEA / RCCM (optionnel)
          </label>
          <Input
            id="client-tax-id"
            name="taxId"
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
            placeholder="Ex: NINEA 009182736"
            leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
          />
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line-subtle pt-4 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isSaving}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSaving}
          >
            {isEditing ? "Enregistrer les modifications" : "Ajouter le client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
