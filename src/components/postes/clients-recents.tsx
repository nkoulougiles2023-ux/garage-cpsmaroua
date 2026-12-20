"use client";

import { useState } from "react";
import { ClientEditDialog, type ClientEditable } from "./client-edit-dialog";
import { nomClient } from "@/lib/utils/nom-client";

export type ClientRecent = ClientEditable & {
  vehicles: { id: string; matricule: string }[];
};

/**
 * Liste des clients récents avec mise à jour immédiate de la ligne après
 * enregistrement du dialogue (sans attendre le rafraîchissement serveur).
 */
export function ClientsRecents({ clients }: { clients: ClientRecent[] }) {
  const [liste, setListe] = useState(clients);

  return (
    <div>
      {liste.map((client) => (
        <div key={client.id} className="client-row">
          <div className="min-w-0">
            <p className="client-row__name">{nomClient(client)}</p>
            <p className="client-row__meta">
              {client.telephone}
              {client.email ? ` · ${client.email}` : ""}
              {client.adresse ? ` · ${client.adresse}` : ""}
              {client.vehicles.length > 0 && (
                <span className="client-row__plates">
                  {client.vehicles.map((v) => (
                    <span key={v.id} className="client-row__plate">
                      {v.matricule}
                    </span>
                  ))}
                </span>
              )}
            </p>
          </div>
          <ClientEditDialog
            client={client}
            redirectAfterSave="/reception/dashboard#clients"
            onUpdated={(maj) =>
              setListe((precedente) =>
                precedente.map((c) => (c.id === maj.id ? { ...c, ...maj } : c)),
              )
            }
          />
        </div>
      ))}
    </div>
  );
}
