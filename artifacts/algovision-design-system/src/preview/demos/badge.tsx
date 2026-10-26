import { Badge } from '../../components/ui/badge';

export function BadgeDemo() {
  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h2 className="eyebrow">Category labels</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Sorting</Badge>
          <Badge>Beginner</Badge>
          <Badge>6 min</Badge>
          <Badge>Step-through mode</Badge>
        </div>
      </section>
      <p className="max-w-xl text-sm text-muted-foreground">
        Tags use a soft muted fill, pill shape, and compact bold type. Use them
        for short categories and state labels rather than actions.
      </p>
    </div>
  );
}
