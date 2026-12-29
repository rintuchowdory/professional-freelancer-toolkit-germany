/* =============================================================
   TaxCalculator.tsx
   Design: Neue Sachlichkeit
   Features: Gewinnermittlung (Einnahmen - Ausgaben) und
   Schätzung einer Einkommensteuer-Rücklage für Freiberufler.
   Alle Werte sind unverbindliche Schätzungen und ersetzen
   keine Steuerberatung.
   ============================================================= */
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Calculator, Info, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Grober Vorschlag für die Rücklagenquote anhand des Gewinns.
 * Bewusst vereinfacht: Der tatsächliche Einkommensteuersatz hängt
 * u. a. von weiteren Einkünften, Sonderausgaben, Familienstand und
 * Kirchensteuer ab und wird hier nicht abgebildet.
 */
function suggestedReserveRate(profit: number): number {
  if (profit <= 12000) return 0;
  if (profit <= 25000) return 15;
  if (profit <= 50000) return 25;
  if (profit <= 80000) return 32;
  return 38;
}

/** Eingaben im deutschen Format ("1.234,56") tolerant einlesen. */
function parseAmount(value: string): number {
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export default function TaxCalculator() {
  const [income, setIncome] = useState("60000");
  const [expenses, setExpenses] = useState("15000");
  const [reserveRate, setReserveRate] = useState(25);

  const incomeValue = parseAmount(income);
  const expensesValue = parseAmount(expenses);
  const profit = incomeValue - expensesValue;
  const taxableProfit = Math.max(profit, 0);

  const suggestedRate = useMemo(
    () => suggestedReserveRate(taxableProfit),
    [taxableProfit]
  );
  const reserve = (taxableProfit * reserveRate) / 100;
  const remaining = profit - reserve;

  const formatEuro = (amount: number) =>
    new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(amount);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight">Steuerrechner</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Gewinn schätzen und eine Rücklage für die Einkommensteuer planen
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Eingaben */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-card border border-border rounded p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-gold" />
              Einnahmen &amp; Ausgaben (pro Jahr)
            </h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs" htmlFor="tax-income">
                  Einnahmen (netto, ohne Umsatzsteuer)
                </Label>
                <div className="relative mt-1">
                  <Input
                    id="tax-income"
                    type="text"
                    inputMode="decimal"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    className="h-9 text-sm financial-value pr-8"
                    placeholder="0,00"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    €
                  </span>
                </div>
              </div>
              <div>
                <Label className="text-xs" htmlFor="tax-expenses">
                  Betriebsausgaben (netto, ohne Vorsteuer)
                </Label>
                <div className="relative mt-1">
                  <Input
                    id="tax-expenses"
                    type="text"
                    inputMode="decimal"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    className="h-9 text-sm financial-value pr-8"
                    placeholder="0,00"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    €
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                <span className="text-muted-foreground">Gewinn</span>
                <span
                  className={cn(
                    "financial-value font-bold",
                    profit < 0 && "text-red-600"
                  )}
                >
                  {formatEuro(profit)}
                </span>
              </div>
              {profit < 0 && (
                <p className="text-xs px-3 py-2 rounded bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  Die Ausgaben übersteigen die Einnahmen — es entsteht ein
                  Verlust, für den keine Einkommensteuer-Rücklage nötig ist.
                </p>
              )}
            </div>
          </div>

          {/* Umsatzsteuer-Hinweis */}
          <div className="bg-amber-gold/8 border border-amber-gold/25 rounded p-4">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-gold shrink-0 mt-0.5" />
              <div className="text-xs space-y-2">
                <p className="font-semibold text-amber-gold">
                  Umsatzsteuer nicht enthalten
                </p>
                <p className="text-muted-foreground">
                  Die Umsatzsteuer (in der Regel 19&nbsp;% bzw. 7&nbsp;%) ist
                  ein durchlaufender Posten und kein Teil Ihres Gewinns.
                  Geben Sie Einnahmen und Ausgaben daher netto ein. Als
                  Kleinunternehmer nach §19 UStG weisen Sie keine
                  Umsatzsteuer aus — prüfen Sie Ihren Status im
                  Kleinunternehmer-Prüfer.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Rücklage */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border border-border rounded p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-gold" />
              Rücklage für die Einkommensteuer
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs" htmlFor="tax-reserve-rate">
                    Rücklagenquote auf den Gewinn
                  </Label>
                  <span className="financial-value text-sm font-bold">
                    {reserveRate}&nbsp;%
                  </span>
                </div>
                <Slider
                  id="tax-reserve-rate"
                  className="mt-3"
                  min={0}
                  max={50}
                  step={1}
                  value={[reserveRate]}
                  onValueChange={(values) => setReserveRate(values[0] ?? 0)}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>0&nbsp;%</span>
                  <span>50&nbsp;%</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>
                  Grober Vorschlag für {formatEuro(taxableProfit)} Gewinn:{" "}
                  <span className="financial-value font-semibold text-foreground">
                    {suggestedRate}&nbsp;%
                  </span>
                </span>
                {suggestedRate !== reserveRate && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] border-amber-gold/30 text-amber-gold hover:bg-amber-gold/10"
                    onClick={() => setReserveRate(suggestedRate)}
                  >
                    Vorschlag übernehmen
                  </Button>
                )}
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Empfohlene Rücklage (Jahr)
                  </span>
                  <span className="financial-value font-bold">
                    {formatEuro(reserve)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Davon monatlich zurücklegen
                  </span>
                  <span className="financial-value font-semibold">
                    {formatEuro(reserve / 12)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Gewinn nach Rücklage
                  </span>
                  <span className="financial-value font-semibold">
                    {formatEuro(remaining)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded p-5">
            <h3 className="text-sm font-semibold mb-3">So wird geschätzt</h3>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>
                Gewinn = Einnahmen − Betriebsausgaben (jeweils netto, ohne
                Umsatz- bzw. Vorsteuer).
              </li>
              <li>
                Die Rücklage ist ein fester Prozentsatz des Gewinns. Der
                Vorschlag steigt stufenweise mit dem Gewinn (0&nbsp;% bis
                12.000&nbsp;€, danach 15&nbsp;%, 25&nbsp;%, 32&nbsp;% bzw.
                38&nbsp;%) und bildet die progressive Besteuerung nur grob
                nach.
              </li>
              <li>
                Nicht berücksichtigt werden u.&nbsp;a. weitere Einkünfte,
                Sonderausgaben, Vorsorgeaufwendungen, Solidaritätszuschlag,
                Kirchensteuer und Gewerbesteuer.
              </li>
            </ul>
            <p className="text-xs text-muted-foreground mt-3 border-t border-border pt-3">
              <strong className="text-foreground">Hinweis:</strong> Diese
              Berechnung ist eine unverbindliche Schätzung zur
              Liquiditätsplanung und keine Steuerberatung. Für verbindliche
              Auskünfte wenden Sie sich an eine Steuerberaterin oder einen
              Steuerberater bzw. an Ihr Finanzamt.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
