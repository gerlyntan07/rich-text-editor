import { useState } from 'react';
import type { RibbonTabConfig, RibbonTabId } from '../types';
import { ToolbarItemView, type ToolbarContext } from './ToolbarControls';

export interface RibbonToolbarProps {
  tabs: RibbonTabConfig[];
  defaultTab?: RibbonTabId;
  ctx: ToolbarContext;
}

/**
 * A2 Ribbon Tabs toolbar matching the emerald header + grouped white panel design.
 * Highlights the contextual `Table` tab with a subtle indicator dot when inside a table.
 */
export function RibbonToolbar({ tabs, defaultTab, ctx }: RibbonToolbarProps) {
  const [activeTabId, setActiveTabId] = useState<RibbonTabId>(
    defaultTab && tabs.some((t) => t.id === defaultTab) ? defaultTab : tabs[0]?.id ?? 'home'
  );

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const isInTable = ctx.editor.isActive('table');

  if (!activeTab) return null;

  return (
    <div className="rte-ribbon" role="region" aria-label="Editor ribbon toolbar">
      <div className="rte-ribbon-tabbar" role="tablist" aria-label="Ribbon tabs">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          const isTableContext = tab.id === 'table' && isInTable;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`rte-ribbon-tab ${isActive ? 'is-active' : ''} ${isTableContext ? 'is-contextual' : ''}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setActiveTabId(tab.id);
                ctx.setActivePopover(null);
              }}
            >
              <span>{tab.label}</span>
              {isTableContext && <span className="rte-context-dot" aria-hidden="true" />}
            </button>
          );
        })}

        {ctx.viewMode !== 'edit' && (
          <button
            type="button"
            className="rte-ribbon-mode-pill"
            onClick={() => ctx.setViewMode('edit')}
            title="Return to editing"
          >
            {ctx.viewMode === 'preview'
              ? 'Preview mode · Edit'
              : ctx.viewMode === 'html'
                ? 'HTML Source · Edit'
                : 'Email HTML · Edit'}
          </button>
        )}
      </div>

      <div className="rte-ribbon-panel" role="tabpanel" aria-label={`${activeTab.label} tools`}>
        {activeTab.groups.map((group) => {
          const layout = group.layout ?? 'row';
          return (
            <div key={group.id} className={`rte-ribbon-group is-${layout}`}>
              <div className="rte-ribbon-group-body">
                {group.rows ? (
                  <div className="rte-ribbon-rows">
                    {group.rows.map((row, rowIdx) => (
                      <div key={`${group.id}-row-${rowIdx}`} className="rte-ribbon-row">
                        {row.map((item, itemIdx) => (
                          <ToolbarItemView
                            key={`${group.id}-${rowIdx}-${item}-${itemIdx}`}
                            item={item}
                            ctx={{
                              ...ctx,
                              variant:
                                group.id === 'history'
                                  ? 'labeled'
                                  : layout === 'large'
                                    ? 'large'
                                    : 'compact',
                            }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={`rte-ribbon-items is-${layout}`}>
                    {(group.items ?? []).map((item, itemIdx) => (
                      <ToolbarItemView
                        key={`${group.id}-${item}-${itemIdx}`}
                        item={item}
                        ctx={{
                          ...ctx,
                          variant:
                            layout === 'large'
                              ? 'large'
                              : layout === 'row' && activeTab.id === 'table'
                                ? 'labeled'
                                : 'compact',
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
              {group.label && <div className="rte-ribbon-group-label">{group.label}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
