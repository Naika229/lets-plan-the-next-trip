import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRightLeft, TrendingUp, TrendingDown, Minus, ExternalLink } from "lucide-react";
import { type CurrencyRate } from "@shared/schema";
import { cn } from "@/lib/utils";

interface CurrencyConverterProps {
  baseCurrency: string;
  destinationCurrency: CurrencyRate;
  popularRates?: CurrencyRate[];
}

const currencySymbols: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  AUD: "A$",
  CAD: "C$",
  CHF: "Fr",
  CNY: "¥",
  INR: "₹",
  MXN: "$",
  BRL: "R$",
  THB: "฿",
};

export function CurrencyConverter({
  baseCurrency,
  destinationCurrency,
  popularRates = [],
}: CurrencyConverterProps) {
  const [amount, setAmount] = useState<string>("100");
  const [fromCurrency, setFromCurrency] = useState(baseCurrency);

  const numericAmount = parseFloat(amount) || 0;
  const convertedAmount = numericAmount * destinationCurrency.rate;

  const formatCurrency = (value: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getTrendIcon = (rate: number) => {
    if (rate > 1.05) return TrendingUp;
    if (rate < 0.95) return TrendingDown;
    return Minus;
  };

  return (
    <Card data-testid="currency-converter">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Estimated Currency Rates</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-end gap-3">
          <div className="flex-1 space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {currencySymbols[fromCurrency] || "$"}
              </span>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8"
                min="0"
                step="1"
                data-testid="input-currency-amount"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>From</Label>
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger className="w-24" data-testid="select-from-currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="CAD">CAD</SelectItem>
                <SelectItem value="AUD">AUD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex h-9 w-9 items-center justify-center">
            <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <Label>To</Label>
            <div className="flex h-9 w-24 items-center justify-center rounded-md border border-input bg-muted px-3 text-sm font-medium">
              {destinationCurrency.code}
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-primary/10 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            {formatCurrency(numericAmount, fromCurrency)} =
          </p>
          <p className="text-2xl font-bold text-primary" data-testid="converted-amount">
            {formatCurrency(convertedAmount, destinationCurrency.code)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            1 {fromCurrency} = {destinationCurrency.rate.toFixed(4)} {destinationCurrency.code}
          </p>
        </div>

        {popularRates.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Quick Reference</p>
            <div className="grid grid-cols-2 gap-2">
              {popularRates.slice(0, 4).map((rate) => {
                const TrendIcon = getTrendIcon(rate.rate);
                return (
                  <div
                    key={rate.code}
                    className="flex items-center justify-between rounded-md bg-muted p-2 text-sm"
                  >
                    <span className="font-medium">{rate.code}</span>
                    <div className="flex items-center gap-1">
                      <span>{rate.rate.toFixed(2)}</span>
                      <TrendIcon
                        className={cn(
                          "h-3 w-3",
                          rate.rate > 1.05 && "text-green-500",
                          rate.rate < 0.95 && "text-red-500",
                          rate.rate >= 0.95 && rate.rate <= 1.05 && "text-muted-foreground"
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground">
          Estimated exchange rates for reference only. Actual rates may vary.
        </p>

        <div className="pt-2 border-t border-border">
          <a
            href={`https://www.xe.com/currencyconverter/convert/?Amount=${numericAmount}&From=${fromCurrency}&To=${destinationCurrency.code}`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-xe-currency"
          >
            <Button variant="outline" size="sm" className="w-full gap-1">
              <ExternalLink className="h-3 w-3" />
              View Live Rates on XE.com
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export function CurrencyConverterSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-6 w-36 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-end gap-3">
          <div className="flex-1 space-y-2">
            <div className="h-4 w-14 animate-pulse rounded bg-muted" />
            <div className="h-9 w-full animate-pulse rounded bg-muted" />
          </div>
          <div className="h-9 w-24 animate-pulse rounded bg-muted" />
          <div className="h-9 w-9 animate-pulse rounded bg-muted" />
          <div className="h-9 w-24 animate-pulse rounded bg-muted" />
        </div>
        <div className="space-y-2 rounded-lg bg-muted p-4 text-center">
          <div className="mx-auto h-4 w-24 animate-pulse rounded bg-muted-foreground/20" />
          <div className="mx-auto h-8 w-32 animate-pulse rounded bg-muted-foreground/20" />
          <div className="mx-auto h-3 w-40 animate-pulse rounded bg-muted-foreground/20" />
        </div>
      </CardContent>
    </Card>
  );
}
