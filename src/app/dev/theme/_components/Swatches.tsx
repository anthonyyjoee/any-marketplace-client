/** Every colour token with the text colour meant to sit on it. Class names are literal for Tailwind. */
const SURFACES = [
  { name: 'background', className: 'bg-background text-foreground' },
  { name: 'card', className: 'bg-card text-card-foreground' },
  { name: 'popover', className: 'bg-popover text-popover-foreground' },
  { name: 'primary', className: 'bg-primary text-primary-foreground' },
  { name: 'secondary', className: 'bg-secondary text-secondary-foreground' },
  { name: 'accent', className: 'bg-accent text-accent-foreground' },
  { name: 'muted', className: 'bg-muted text-muted-foreground' },
  { name: 'destructive', className: 'bg-destructive text-destructive-foreground' },
  { name: 'success', className: 'bg-success text-success-foreground' },
  { name: 'warning', className: 'bg-warning text-warning-foreground' },
  { name: 'sale', className: 'bg-sale text-sale-foreground' },
];

const LINES = [
  { name: 'border', className: 'border-border' },
  { name: 'input', className: 'border-input' },
  { name: 'ring', className: 'border-ring' },
];

export function Swatches() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {SURFACES.map(({ name, className }) => (
        <div key={name} className={`rounded-lg border p-4 ${className}`}>
          <p className="font-medium">{name}</p>
          <p className="text-sm">Aa text on {name}</p>
        </div>
      ))}
      {LINES.map(({ name, className }) => (
        <div key={name} className={`rounded-lg border-2 p-4 ${className}`}>
          <p className="font-medium">{name}</p>
          <p className="text-sm text-muted-foreground">line colour</p>
        </div>
      ))}
      <div className="rounded-lg border p-4">
        <p className="font-medium">price</p>
        <p className="text-lg font-semibold text-price">Rp 150.000</p>
      </div>
    </div>
  );
}
