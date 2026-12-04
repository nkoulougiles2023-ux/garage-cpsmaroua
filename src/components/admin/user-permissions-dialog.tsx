"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { updateUserPermissions } from "@/lib/actions/permissions";
import {
  definitionsAttribuables,
  actionParDefaut,
  pageParDefaut,
  type PermissionsEffectives,
  type PermissionDefinition,
} from "@/lib/permissions";
import { Loader2, RotateCcw, Shield } from "lucide-react";

interface Props {
  userId: string;
  userName: string;
  role: string;
  currentPermissions: PermissionsEffectives;
}

function groupes(definitions: PermissionDefinition[]) {
  const resultat = new Map<string, PermissionDefinition[]>();
  for (const definition of definitions) {
    const liste = resultat.get(definition.group) ?? [];
    liste.push(definition);
    resultat.set(definition.group, liste);
  }
  return Array.from(resultat.entries());
}

export function UserPermissionsDialog({ userId, userName, role, currentPermissions }: Props) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pages, setPages] = React.useState<Record<string, boolean>>(currentPermissions.pages);
  const [actions, setActions] = React.useState<Record<string, boolean>>(currentPermissions.actions);
  const [loading, setLoading] = React.useState(false);
  const [erreur, setErreur] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setPages(currentPermissions.pages);
      setActions(currentPermissions.actions);
      setErreur(null);
    }
  }, [open, currentPermissions]);

  const { pages: pagesAttribuables, actions: actionsAttribuables } = React.useMemo(
    () => definitionsAttribuables(),
    []
  );

  function reinitialiser() {
    setPages(
      Object.fromEntries(pagesAttribuables.map((definition) => [definition.key, pageParDefaut(role, definition)]))
    );
    setActions(
      Object.fromEntries(actionsAttribuables.map((definition) => [definition.key, actionParDefaut(role, definition)]))
    );
  }

  async function enregistrer() {
    setLoading(true);
    setErreur(null);
    try {
      const pagesEnvoyees = Object.fromEntries(
        pagesAttribuables.map((definition) => [definition.key, pages[definition.key] ?? pageParDefaut(role, definition)])
      );
      const actionsEnvoyees = Object.fromEntries(
        actionsAttribuables.map((definition) => [definition.key, actions[definition.key] ?? actionParDefaut(role, definition)])
      );
      const resultat = await updateUserPermissions(userId, { pages: pagesEnvoyees, actions: actionsEnvoyees });
      if ("error" in resultat && resultat.error) {
        setErreur(String(resultat.error));
        return;
      }
      setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const nombrePages = pagesAttribuables.filter((definition) => pages[definition.key]).length;
  const nombreActions = actionsAttribuables.filter((definition) => actions[definition.key]).length;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <Shield className="mr-1 h-3.5 w-3.5" />
            Permissions
          </Button>
        }
      />
      <DialogContent className="w-[calc(100vw-2rem)] max-w-3xl sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Permissions — {userName}</DialogTitle>
          <DialogDescription>
            Rôle de base : <strong>{role}</strong>. Les pages déterminent les écrans visibles ; les tâches autorisent
            les actions métier. L’administrateur conserve tous les droits.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
          <span>{nombrePages} page(s) autorisée(s)</span>
          <span>·</span>
          <span>{nombreActions} tâche(s) autorisée(s)</span>
          <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={reinitialiser}>
            <RotateCcw className="mr-1 h-3.5 w-3.5" />
            Droits du rôle
          </Button>
        </div>

        <div className="max-h-[62vh] space-y-6 overflow-y-auto pr-1">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Pages et fonctionnalités</h3>
            {groupes(pagesAttribuables).map(([groupe, definitions]) => (
              <div key={groupe} className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{groupe}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {definitions.map((definition) => (
                    <div
                      key={definition.key}
                      className="flex items-start justify-between gap-3 rounded-lg border p-3"
                    >
                      <div className="min-w-0">
                        <Label className="text-sm font-medium">{definition.label}</Label>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{definition.key}</p>
                      </div>
                      <Switch
                        checked={pages[definition.key] ?? pageParDefaut(role, definition)}
                        onCheckedChange={(checked) =>
                          setPages((prev) => ({ ...prev, [definition.key]: checked }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Tâches autorisées</h3>
            {groupes(actionsAttribuables).map(([groupe, definitions]) => (
              <div key={groupe} className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{groupe}</p>
                <div className="grid gap-2">
                  {definitions.map((definition) => (
                    <div
                      key={definition.key}
                      className="flex items-start justify-between gap-3 rounded-lg border p-3"
                    >
                      <div className="min-w-0">
                        <Label className="text-sm font-medium">{definition.label}</Label>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {definition.description ?? definition.key}
                        </p>
                      </div>
                      <Switch
                        checked={actions[definition.key] ?? actionParDefaut(role, definition)}
                        onCheckedChange={(checked) =>
                          setActions((prev) => ({ ...prev, [definition.key]: checked }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </div>

        {erreur ? <p className="text-sm text-destructive">{erreur}</p> : null}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Annuler
          </Button>
          <Button onClick={enregistrer} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Enregistrer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
