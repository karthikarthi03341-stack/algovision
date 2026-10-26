import { ArrowRight } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Panel } from '../../components/ui/panel';

export function PanelDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Panel asChild className="p-[18px]">
        <article>
          <Badge>Sorting</Badge>
          <h2 className="display mt-4 text-xl font-semibold">Merge sort</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            A calm surface for grouping related content and actions.
          </p>
          <Button variant="ghost" className="mt-3">
            Explore <ArrowRight size={14} />
          </Button>
        </article>
      </Panel>
      <Panel className="flex min-h-40 flex-col justify-between p-5">
        <div>
          <p className="eyebrow">Learning progress</p>
          <p className="display mt-2 text-3xl font-semibold">4 / 8</p>
        </div>
        <div className="h-[7px] overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 rounded-full bg-primary" />
        </div>
      </Panel>
    </div>
  );
}
