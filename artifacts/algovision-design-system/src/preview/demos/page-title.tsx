import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { PageTitle } from '../../components/ui/page-title';
import { Badge } from '../../components/ui/badge';

export function PageTitleDemo() {
  return (
    <div className="space-y-10">
      <section>
        <p className="eyebrow mb-4">Without an action</p>
        <PageTitle
          kicker="Interactive lab / graphs"
          title="Follow the connections"
          description="Explore a weighted graph and watch how the frontier changes as each node is visited."
        />
      </section>

      <section className="border-t border-border pt-8">
        <p className="eyebrow mb-4">With a trailing action</p>
        <PageTitle
          kicker="Your local workspace"
          title="Progress, at your pace"
          description="A clear title, short explanation, and optional action stay grouped on a flexible row."
          action={
            <Button>
              <RotateCcw size={14} />
              Clear progress
            </Button>
          }
        />
        <div className="flex items-center gap-2">
          <Badge>Responsive</Badge>
          <span className="text-sm text-muted-foreground">
            The action wraps below the title when space is limited.
          </span>
          <Button variant="primary" className="ml-auto">
            Open library <ArrowRight size={14} />
          </Button>
        </div>
      </section>
    </div>
  );
}
