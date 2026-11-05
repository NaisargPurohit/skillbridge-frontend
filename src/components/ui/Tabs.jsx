import React, { useState, useId, useRef } from 'react';

/**
 * Tabs provides a fully accessible WAI-ARIA tabbed interface with arrow key navigation.
 *
 * @param {Object} props
 * @param {Array<{id: string, label: string, content: React.ReactNode, icon?: React.ReactNode, disabled?: boolean}>} props.tabs - Tab definitions.
 * @param {string} [props.defaultTab] - Initial active tab id.
 * @param {string} [props.activeTab] - Controlled active tab id.
 * @param {Function} [props.onChange] - Callback when active tab changes.
 * @param {string} [props.ariaLabel='Navigation Tabs'] - Accessible label for the tablist.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function Tabs({
  tabs = [],
  defaultTab,
  activeTab: controlledActiveTab,
  onChange,
  ariaLabel = 'Navigation Tabs',
  className = '',
}) {
  const generatedId = useId();
  const [internalActiveTab, setInternalActiveTab] = useState(
    defaultTab || (tabs.length > 0 ? tabs[0].id : '')
  );

  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  const tabRefs = useRef([]);

  const handleSelect = (id) => {
    if (controlledActiveTab === undefined) {
      setInternalActiveTab(id);
    }
    onChange?.(id);
  };

  const handleKeyDown = (e, index) => {
    const enabledTabs = tabs.filter((t) => !t.disabled);
    const currentIndex = enabledTabs.findIndex((t) => t.id === tabs[index].id);

    let nextIndex = null;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % enabledTabs.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIndex = enabledTabs.length - 1;
    }

    if (nextIndex !== null) {
      const targetTab = enabledTabs[nextIndex];
      handleSelect(targetTab.id);
      const originalIndex = tabs.findIndex((t) => t.id === targetTab.id);
      tabRefs.current[originalIndex]?.focus();
    }
  };

  const activeItem = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className={`w-full ${className}`.trim()}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="dark:border-teal-soft/20 flex overflow-x-auto min-w-0 max-w-full border-b border-surface-border"
      >
        {tabs.map((tab, idx) => {
          const isSelected = tab.id === activeTab;
          const tabId = `${generatedId}-tab-${tab.id}`;
          const panelId = `${generatedId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              ref={(el) => (tabRefs.current[idx] = el)}
              role="tab"
              id={tabId}
              aria-selected={isSelected}
              aria-controls={panelId}
              disabled={tab.disabled}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelect(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-2.5 text-sm font-medium transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected
                  ? 'font-semibold text-teal dark:text-teal-soft'
                  : 'dark:text-sand/70 text-surface-muted hover:text-surface-text dark:hover:text-sand'
              }`}
            >
              {tab.icon && <span aria-hidden="true">{tab.icon}</span>}
              <span>{tab.label}</span>
              {isSelected && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal dark:bg-teal-soft"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          role="tabpanel"
          id={`${generatedId}-panel-${activeItem.id}`}
          aria-labelledby={`${generatedId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}

export default Tabs;
