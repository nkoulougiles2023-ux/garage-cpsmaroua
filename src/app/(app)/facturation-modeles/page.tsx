import { requireRole } from "@/lib/auth-utils";
import { getClientsFacturation } from "@/lib/actions/facturation-profils";
import { ProfilsFacturation } from "@/components/facturation/profils-facturation";
import { ReceiptText } from "lucide-react";

export default async function FacturationModelesPage() {
  await requireRole(["ADMIN", "CONTROLEUR"]);
  const clients = await getClientsFacturation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <ReceiptText className="h-6 w-6" />
          Modèles de facturation
        </h1>
        <p className="text-sm text-muted-foreground">
          Chaque client peut avoir sa propre forme de facture : facture ou proforma, numérotation
          avec préfixe, mentions DOIT (RC, NIU, statistique, capital), TVA 19,25 %, retenue AIR/IR
          2,2 % ou 5,5 %, bloc « services rendus », attestation de services faits.
        </p>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <b>Exemple :</b> pour une société comme OLAM ou CFAO, indiquer le préfixe (OLAM), le modèle
        de numéro <code>{"{seq3}/{prefixe}/CPS/{yy}"}</code>, la retenue AIR 5,5 % ou IR 2,2 % et les
        mentions DOIT. Pour ACF, cocher « attestation de services faits ». Les particuliers restent
        en facture standard sans TVA ni retenue.
      </div>

      <ProfilsFacturation clients={clients} />
    </div>
  );
}
