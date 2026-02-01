import {
  isGetItemsMessage,
  isAddItemMessage,
  isDeleteItemMessage,
  isClearAllMessage,
  isGetItemCountMessage,
} from '../shared/messages';

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'add-follow-up',
    title: chrome.i18n.getMessage('addFollowUp') || 'Add follow-up comment',
    contexts: ['selection'],
  });
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'add-follow-up' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'TRIGGER_ADD_FOLLOW_UP' });
  }
});

// Handle keyboard shortcut
chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'add-follow-up' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'TRIGGER_ADD_FOLLOW_UP' });
  }
});

// Route messages between popup and content script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  // Messages from popup need to be routed to the active tab's content script
  if (isGetItemsMessage(message) || isAddItemMessage(message) ||
      isDeleteItemMessage(message) || isClearAllMessage(message) ||
      isGetItemCountMessage(message)) {

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      if (activeTab?.id) {
        chrome.tabs.sendMessage(activeTab.id, message, (response) => {
          sendResponse(response);
        });
      } else {
        sendResponse({ type: 'ERROR', error: 'No active tab found' });
      }
    });

    return true; // Keep message channel open for async response
  }
});

// Update badge when item count changes
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'UPDATE_BADGE') {
    const count = message.count as number;
    chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' });
    chrome.action.setBadgeBackgroundColor({ color: '#4A90D9' });
  }

  // Open popup/settings
  if (message.type === 'OPEN_POPUP') {
    chrome.action.openPopup().catch(() => {
      // Fallback: open popup page in new tab if openPopup fails
      chrome.tabs.create({ url: chrome.runtime.getURL('src/popup/index.html') });
    });
  }
});
