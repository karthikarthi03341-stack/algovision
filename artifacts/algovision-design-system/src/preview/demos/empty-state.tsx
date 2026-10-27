import { ArrowRight, Bookmark, Clock3 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { EmptyState } from '../../components/ui/empty-state';
import { Panel } from '../../components/ui/panel';

export function EmptyStateDemo() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel className="p-5">
        <div className="eyebrow mb-3 flex items-center gap-2">
          <Clock3 size={13} />
          Recent topics
        </div>
        <EmptyState
          title="No recent topics yet"
          description="Open a workshop or lesson and it’ll appear here."
          action={
            <Button asChild>
              <a href="#library">
                Browse the library <ArrowRight size={13} />
              </a>
            </Button>
          }
        />
      </Panel>

      <Panel className="p-5">
        <div className="eyebrow mb-3 flex items-center gap-2">
          <Bookmark size={13} />
          Saved for later
        </div>
        <EmptyState
          title="Your shelf is empty"
          description="Save topics from the library to return to them."
          action={
            <Button variant="ghost" asChild>
              <a href="#topics">
                Find a topic <ArrowRight size={13} />
              </a>
            </Button>
          }
        />
      </Panel>
    </div>
  );
}
