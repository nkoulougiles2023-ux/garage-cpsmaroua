"use client";

import { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PenLine, Upload } from "lucide-react";

interface SignaturePadProps {
  onSign: (signature: string) => void;
  label: string;
}

const MAX_SCAN_BYTES = 3 * 1024 * 1024;
const TYPES_ACCEPTES = ["image/png", "image/jpeg", "image/webp"];

export function SignaturePad({ onSign, label }: SignaturePadProps) {
  const sigRef = useRef<SignatureCanvas>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"dessin" | "scan">("dessin");
  const [scan, setScan] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  function reinitialiser() {
    sigRef.current?.clear();
    setScan(null);
    setErreur(null);
    setMode("dessin");
  }

  function handleConfirm() {
    if (mode === "scan") {
      if (!scan) {
        setErreur("Téléversez d'abord le scan de la signature.");
        return;
      }
      onSign(scan);
      setOpen(false);
      return;
    }
    if (!sigRef.current || sigRef.current.isEmpty()) {
      setErreur("Signez dans le cadre avant de confirmer.");
      return;
    }
    const dataUrl = sigRef.current.getTrimmedCanvas().toDataURL("image/png");
    onSign(dataUrl);
    setOpen(false);
  }

  function lireFichier(fichier: File | null) {
    setErreur(null);
    if (!fichier) return;
    if (!TYPES_ACCEPTES.includes(fichier.type)) {
      setErreur("Format accepté : PNG, JPG ou WEBP.");
      return;
    }
    if (fichier.size > MAX_SCAN_BYTES) {
      setErreur("Le scan doit faire moins de 3 Mo.");
      return;
    }
    const lecteur = new FileReader();
    lecteur.onload = () => {
      const resultat = typeof lecteur.result === "string" ? lecteur.result : null;
      if (!resultat) {
        setErreur("Lecture du fichier impossible.");
        return;
      }
      setScan(resultat);
    };
    lecteur.onerror = () => setErreur("Lecture du fichier impossible.");
    lecteur.readAsDataURL(fichier);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(valeur) => {
        setOpen(valeur);
        if (!valeur) reinitialiser();
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" type="button" />}>
        <PenLine className="mr-2 h-4 w-4" />
        {label}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Button type="button" variant={mode === "dessin" ? "default" : "outline"} size="sm" onClick={() => setMode("dessin")}>
              <PenLine className="mr-1 h-4 w-4" /> Signer à l&apos;écran
            </Button>
            <Button type="button" variant={mode === "scan" ? "default" : "outline"} size="sm" onClick={() => setMode("scan")}>
              <Upload className="mr-1 h-4 w-4" /> Téléverser un scan
            </Button>
          </div>

          {mode === "dessin" ? (
            <>
              <p className="text-sm text-muted-foreground">
                Faites signer le client directement sur l&apos;écran tactile de la tablette ou de l&apos;ordinateur.
              </p>
              <div className="rounded-md border border-dashed border-border bg-white">
                <SignatureCanvas
                  ref={sigRef}
                  penColor="black"
                  canvasProps={{
                    width: 480,
                    height: 200,
                    className: "rounded-md w-full",
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Pour un client à distance ou une société : téléversez la signature scannée ou photographiée (fond blanc de préférence).
              </p>
              <div className="space-y-2">
                <Label htmlFor="scan-signature">Fichier de signature</Label>
                <Input
                  id="scan-signature"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(evenement) => lireFichier(evenement.target.files?.[0] ?? null)}
                />
                {scan ? (
                  <div className="rounded-md border bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={scan} alt="Aperçu de la signature" className="mx-auto max-h-40 object-contain" />
                  </div>
                ) : null}
              </div>
            </>
          )}

          {erreur ? <p className="text-sm text-destructive">{erreur}</p> : null}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => { setScan(null); sigRef.current?.clear(); setErreur(null); }}>
              Effacer
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="button" onClick={handleConfirm}>Confirmer la signature</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
