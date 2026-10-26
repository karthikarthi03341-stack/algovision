import { Button } from '../../components/ui/button';

export function ButtonDemo() {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="eyebrow">Variants</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default action</Button>
          <Button variant="primary">Start exploring</Button>
          <Button variant="ghost">Quiet action</Button>
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="eyebrow">States</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled>
            Unavailable
          </Button>
          <Button variant="ghost" aria-label="Icon action" className="!w-[38px] !px-0">
            <span aria-hidden="true">↗</span>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Buttons keep a compact 38px control height, clear focus outline, and a
          small lift on hover.
        </p>
      </section>
    </div>
  );
}
