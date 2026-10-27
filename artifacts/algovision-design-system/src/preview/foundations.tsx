import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Field } from '../components/ui/field';
import { NavigationLink } from '../components/ui/navigation-link';
import { Panel } from '../components/ui/panel';
import { PageTitle } from '../components/ui/page-title';
import { EmptyState } from '../components/ui/empty-state';
import { Guidelines } from './parts';
import { ArrowRight } from 'lucide-react';

const CORE_SWATCHES = [
  { name: 'Primary', className: 'bg-primary' },
  { name: 'Secondary', className: 'bg-secondary' },
  { name: 'Accent', className: 'bg-accent' },
] as const;

const SUPPORTING_SWATCHES = [
  { name: 'Background', className: 'border bg-background' },
  { name: 'Card', className: 'bg-card' },
  { name: 'Muted', className: 'bg-muted' },
  { name: 'Destructive', className: 'bg-destructive' },
  { name: 'Sidebar', className: 'bg-sidebar' },
] as const;

const TYPE_SCALE = [
  { label: 'Display · Manrope', className: 'display text-4xl font-bold' },
  { label: 'Interface · DM Sans', className: 'font-sans text-base' },
  { label: 'Code · DM Mono', className: 'font-mono text-sm' },
] as const;

const SPACING_SCALE = [
  { label: '4', className: 'w-4' },
  { label: '8', className: 'w-8' },
  { label: '12', className: 'w-12' },
  { label: '16', className: 'w-16' },
  { label: '24', className: 'w-24' },
] as const;

function Swatch({
  name,
  className,
}: {
  name: string;
  className: string;
}) {
  return (
    <div className="space-y-2">
      <div className={`h-16 rounded-lg ${className}`} />
      <p className="text-sm font-medium">{name}</p>
    </div>
  );
}

export function OverviewPage() {
  return (
    <div className="space-y-5">
      <PageTitle
        kicker="AlgoVision / design system"
        title="Learn the shape of it"
        description="A reusable visual toolkit extracted from AlgoVision’s interactive algorithm-learning app."
        action={
          <Button variant="primary" asChild>
            <a href="#components">
              Browse components <ArrowRight size={14} />
            </a>
          </Button>
        }
      />
      <Panel className="p-5">
        <h2 className="eyebrow">Core palette</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {CORE_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-5">
          <h2 className="eyebrow">Typography</h2>
          <div className="mt-4 space-y-4">
            {TYPE_SCALE.map((entry) => (
              <div key={entry.label}>
                <p className="eyebrow mb-1">{entry.label}</p>
                <p className={entry.className}>Make the invisible make sense.</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="space-y-4 p-5">
          <h2 className="eyebrow">Pilot components</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary">Start exploring</Button>
            <Button variant="ghost">Quiet action</Button>
            <Badge>Sorting</Badge>
          </div>
          <label className="grid gap-2">
            <span className="eyebrow">Search topics</span>
            <Field placeholder="Search algorithms…" />
          </label>
          <Panel className="bg-sidebar p-3">
            <nav aria-label="Preview navigation">
              <NavigationLink href="#overview" active>
                Workshop overview
              </NavigationLink>
            </nav>
          </Panel>
        </Panel>
      </div>

      <Panel className="p-5">
        <h2 className="eyebrow">Supporting roles</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {SUPPORTING_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </Panel>

      <Panel className="space-y-3 p-5">
        <h2 className="eyebrow">Observed usage</h2>
        <Guidelines
          items={[
            {
              kind: 'do',
              text: 'Use the primary role for the main action and completed state; reserve the accent role for a distinct current or highlighted state.',
            },
            {
              kind: 'do',
              text: 'Keep category labels compact and non-interactive; use buttons for actions.',
            },
            {
              kind: 'do',
              text: 'Use the monospace eyebrow for section context, not long descriptions.',
            },
          ]}
        />
      </Panel>

      <Panel className="p-5">
        <h2 className="eyebrow mb-3">Reusable empty state</h2>
        <EmptyState
          title="No saved topics yet"
          description="The empty-state pattern keeps the next useful action clear."
          action={
            <Button asChild>
              <a href="#library">
                Explore topics <ArrowRight size={13} />
              </a>
            </Button>
          }
        />
      </Panel>
    </div>
  );
}

export function ColorsPage() {
  return (
    <div className="space-y-8">
      <Panel className="space-y-4 p-6">
        <div>
          <h2 className="font-semibold">Core palette</h2>
          <p className="text-sm text-muted-foreground">
            Primary, secondary, and accent colors preserve the distinction in
            both AlgoVision themes.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {CORE_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </Panel>
      <Panel className="space-y-4 p-6">
        <div>
          <h2 className="font-semibold">Supporting roles</h2>
          <p className="text-sm text-muted-foreground">
            Surfaces and semantic roles used by the app and its visual traces.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {SUPPORTING_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function FontsPage() {
  return (
    <Panel className="space-y-8 p-6">
      {TYPE_SCALE.map((entry) => (
        <section key={entry.label} className="border-b pb-6 last:border-0 last:pb-0">
          <h2 className="eyebrow">{entry.label}</h2>
          <p className={`${entry.className} mt-3`}>
            Build products people understand.
          </p>
        </section>
      ))}
      <p className="text-sm text-muted-foreground">
        DM Sans handles interface text, Manrope provides the display voice, and
        DM Mono is used for code and compact algorithm metadata.
      </p>
    </Panel>
  );
}

export function LayoutPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel className="p-6">
        <h2 className="font-semibold">Spacing</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The source app uses a 4px base step.
        </p>
        <div className="mt-6 space-y-4">
          {SPACING_SCALE.map((space) => (
            <div key={space.label} className="flex items-center gap-4">
              <span className="w-8 font-mono text-xs text-muted-foreground">
                {space.label}px
              </span>
              <div className={`h-3 rounded-full bg-primary ${space.className}`} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="space-y-4 p-6">
        <h2 className="font-semibold">Corners and hierarchy</h2>
        <div className="flex flex-wrap items-end gap-4">
          <div className="h-20 w-28 rounded-[16px] border border-border bg-card" />
          <div className="h-12 w-28 rounded-[9px] border border-border bg-muted" />
          <div className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            Tag
          </div>
        </div>
        <Guidelines
          items={[
            {
              kind: 'do',
              text: 'Keep large display headings separate from their supporting description.',
            },
            {
              kind: 'do',
              text: 'Use 16px corners for panels, 9px for controls, and pill corners for tags.',
            },
          ]}
        />
      </Panel>
    </div>
  );
}
