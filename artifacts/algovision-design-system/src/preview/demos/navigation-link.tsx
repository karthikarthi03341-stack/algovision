import { Panel } from '../../components/ui/panel';
import { NavigationLink } from '../../components/ui/navigation-link';

export function NavigationLinkDemo() {
  return (
    <Panel className="max-w-xs bg-sidebar p-3 text-sidebar-foreground">
      <p className="eyebrow mb-2 px-3 text-sidebar-foreground/50">Workshop</p>
      <nav aria-label="Example workshop navigation" className="grid gap-1">
        <NavigationLink href="#overview" active>
          Overview
        </NavigationLink>
        <NavigationLink href="#visualizer">Sorting &amp; search</NavigationLink>
        <NavigationLink href="#graphs">Graph traversal</NavigationLink>
      </nav>
    </Panel>
  );
}
