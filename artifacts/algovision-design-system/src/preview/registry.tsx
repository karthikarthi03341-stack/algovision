import { lazy, type ComponentType } from 'react';
import {
  ColorsPage,
  FontsPage,
  LayoutPage,
  OverviewPage,
} from './foundations';

function lazyPage(load: () => Promise<ComponentType>) {
  return lazy(async () => ({ default: await load() }));
}

const ButtonDemo = lazyPage(() =>
  import('./demos/button').then(({ ButtonDemo }) => ButtonDemo),
);
const FieldDemo = lazyPage(() =>
  import('./demos/field').then(({ FieldDemo }) => FieldDemo),
);
const PanelDemo = lazyPage(() =>
  import('./demos/panel').then(({ PanelDemo }) => PanelDemo),
);
const BadgeDemo = lazyPage(() =>
  import('./demos/badge').then(({ BadgeDemo }) => BadgeDemo),
);
const NavigationLinkDemo = lazyPage(() =>
  import('./demos/navigation-link').then(
    ({ NavigationLinkDemo }) => NavigationLinkDemo,
  ),
);
const PageTitleDemo = lazyPage(() =>
  import('./demos/page-title').then(({ PageTitleDemo }) => PageTitleDemo),
);
const EmptyStateDemo = lazyPage(() =>
  import('./demos/empty-state').then(({ EmptyStateDemo }) => EmptyStateDemo),
);

export type PreviewEntry = {
  id: string;
  name: string;
  description: string;
  Page: ComponentType;
};

export type NavGroup = {
  name: string;
  entries: PreviewEntry[];
};

export const DESIGN_SYSTEM = {
  title: 'AlgoVision Design System',
  description:
    'A reusable visual toolkit extracted from AlgoVision’s interactive algorithm-learning app.',
} as const;

export const OVERVIEW_ENTRY: PreviewEntry = {
  id: 'overview',
  name: 'Overview',
  description: 'The visual foundations and pilot components from AlgoVision.',
  Page: OverviewPage,
};

export const NAV_GROUPS: NavGroup[] = [
  {
    name: 'Colors',
    entries: [
      {
        id: 'color-roles',
        name: 'Color roles',
        description: 'Brand, semantic, text, background, and border colors.',
        Page: ColorsPage,
      },
    ],
  },
  {
    name: 'Fonts',
    entries: [
      {
        id: 'type-scale',
        name: 'Type scale',
        description: 'The source app’s interface, display, and code faces.',
        Page: FontsPage,
      },
    ],
  },
  {
    name: 'Layout',
    entries: [
      {
        id: 'spacing-radius',
        name: 'Spacing and radius',
        description: 'The spacing rhythm and corner treatments used by the app.',
        Page: LayoutPage,
      },
    ],
  },
  {
    name: 'Actions',
    entries: [
      {
        id: 'button',
        name: 'Buttons',
        description: 'Default, primary, and ghost actions with focus and disabled states.',
        Page: ButtonDemo,
      },
    ],
  },
  {
    name: 'Forms & inputs',
    entries: [
      {
        id: 'field',
        name: 'Fields',
        description: 'Native text inputs and select controls.',
        Page: FieldDemo,
      },
    ],
  },
  {
    name: 'Surfaces',
    entries: [
      {
        id: 'panel',
        name: 'Panels',
        description: 'The repeated card and content-surface treatment.',
        Page: PanelDemo,
      },
    ],
  },
  {
    name: 'Data display',
    entries: [
      {
        id: 'badge',
        name: 'Tags',
        description: 'Compact category and status labels.',
        Page: BadgeDemo,
      },
    ],
  },
  {
    name: 'Navigation',
    entries: [
      {
        id: 'navigation-link',
        name: 'Navigation links',
        description: 'Sidebar links and their current-page state.',
        Page: NavigationLinkDemo,
      },
    ],
  },
  {
    name: 'Content',
    entries: [
      {
        id: 'page-title',
        name: 'Page titles',
        description: 'Eyebrow, display heading, supporting copy, and optional action.',
        Page: PageTitleDemo,
      },
      {
        id: 'empty-state',
        name: 'Empty states',
        description: 'Concise empty-state copy and a consumer-provided action.',
        Page: EmptyStateDemo,
      },
    ],
  },
];

export const ALL_ENTRIES: PreviewEntry[] = [
  OVERVIEW_ENTRY,
  ...NAV_GROUPS.flatMap((group) => group.entries),
];

const duplicateIds = ALL_ENTRIES.map((entry) => entry.id).filter(
  (id, index, ids) => ids.indexOf(id) !== index,
);

if (duplicateIds.length > 0) {
  throw new Error(
    `Duplicate preview page id(s): ${[...new Set(duplicateIds)].join(
      ', ',
    )}. Every page id must be unique across all nav groups.`,
  );
}
