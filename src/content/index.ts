import { mount } from 'svelte';
import App from './App.svelte';

const hostElement = document.createElement('div');
hostElement.id = 'ai-follow-up-helper-root';
document.body.appendChild(hostElement);

const shadowRoot = hostElement.attachShadow({ mode: 'open' });

const container = document.createElement('div');
container.id = 'ai-follow-up-helper-container';
shadowRoot.appendChild(container);

const style = document.createElement('style');
style.textContent = `
  * {
    box-sizing: border-box;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  }

  /* Selection Button */
  .selection-button {
    position: absolute;
    z-index: 2147483647;
    height: 28px;
    border-radius: 14px;
    background: #4A90D9;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    transition: transform 0.15s, background 0.15s;
    padding: 0 10px 0 8px;
    white-space: nowrap;
  }

  .selection-button:hover {
    background: #357ABD;
    transform: scale(1.05);
  }

  .selection-button svg {
    width: 14px;
    height: 14px;
    fill: white;
    flex-shrink: 0;
  }

  .selection-button span {
    font-size: 12px;
    font-weight: 500;
    color: white;
  }

  .selection-button.dark {
    background: #5BA0E9;
  }

  .selection-button.dark:hover {
    background: #4A90D9;
  }

  /* Inline Comment Input */
  .inline-comment-input {
    position: absolute;
    z-index: 2147483647;
    width: 280px;
    background: white;
    border-radius: 10px;
    padding: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  }

  .inline-comment-input.dark {
    background: #2d2d2d;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  }

  .selected-text-preview {
    background: #f5f5f5;
    border-radius: 6px;
    padding: 8px;
    font-size: 12px;
    color: #666;
    margin-bottom: 8px;
    max-height: 60px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    border: 1px solid #e0e0e0;
  }

  .dark .selected-text-preview {
    background: #3d3d3d;
    color: #aaa;
    border-color: #4d4d4d;
  }

  .comment-textarea {
    width: 100%;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 13px;
    resize: none;
    font-family: inherit;
    margin-bottom: 8px;
    background: white;
    color: #333;
  }

  .dark .comment-textarea {
    background: #3d3d3d;
    border-color: #4d4d4d;
    color: #eee;
  }

  .comment-textarea:focus {
    outline: none;
    border-color: #4A90D9;
    box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.2);
  }

  .input-actions {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
  }

  /* Comments Panel */
  .comments-panel {
    position: fixed;
    right: 20px;
    bottom: 20px;
    width: 320px;
    max-height: 500px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
    z-index: 2147483646;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .comments-panel.dark {
    background: #2d2d2d;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 14px;
    border-bottom: 1px solid #eee;
    background: #fafafa;
  }

  .dark .panel-header {
    background: #353535;
    border-bottom-color: #444;
  }

  .panel-title {
    font-size: 14px;
    font-weight: 600;
    color: #333;
  }

  .dark .panel-title {
    color: #eee;
  }

  .header-actions {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .toggle-btn {
    background: transparent;
    border: none;
    border-radius: 4px;
    padding: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }

  .toggle-btn:hover {
    background: #e8e8e8;
  }

  .dark .toggle-btn:hover {
    background: #444;
  }

  .toggle-btn svg {
    width: 16px;
    height: 16px;
    fill: #666;
  }

  .dark .toggle-btn svg {
    fill: #aaa;
  }

  .lang-toggle {
    background: #e8e8e8;
    border: none;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 11px;
    font-weight: 600;
    color: #555;
    cursor: pointer;
    transition: background 0.15s;
  }

  .lang-toggle:hover {
    background: #ddd;
  }

  .dark .lang-toggle {
    background: #444;
    color: #ccc;
  }

  .dark .lang-toggle:hover {
    background: #555;
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
    min-height: 60px;
    max-height: 200px;
  }

  .empty-state {
    text-align: center;
    color: #999;
    font-size: 13px;
    padding: 20px 10px;
  }

  .dark .empty-state {
    color: #777;
  }

  .items-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .item {
    position: relative;
    background: #f8f8f8;
    border-radius: 8px;
    padding: 10px;
    padding-right: 28px;
  }

  .dark .item {
    background: #3a3a3a;
  }

  .item-quote {
    font-size: 12px;
    color: #666;
    background: #fff;
    border-left: 3px solid #4A90D9;
    padding: 6px 8px;
    margin-bottom: 6px;
    border-radius: 0 4px 4px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dark .item-quote {
    background: #2d2d2d;
    color: #aaa;
  }

  .item-comment {
    font-size: 13px;
    color: #333;
    line-height: 1.4;
  }

  .dark .item-comment {
    color: #ddd;
  }

  .item-delete {
    position: absolute;
    top: 8px;
    right: 6px;
    width: 20px;
    height: 20px;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0.4;
    transition: opacity 0.15s;
  }

  .item-delete:hover {
    opacity: 1;
  }

  .item-delete svg {
    width: 14px;
    height: 14px;
    fill: #666;
  }

  .dark .item-delete svg {
    fill: #aaa;
  }

  .panel-footer {
    display: flex;
    gap: 8px;
    padding: 10px 12px;
    border-top: 1px solid #eee;
    background: #fafafa;
  }

  .dark .panel-footer {
    background: #353535;
    border-top-color: #444;
  }

  /* Generated text section */
  .generated-section {
    padding: 10px 12px;
    border-top: 1px solid #eee;
    background: #f5f5f5;
  }

  .dark .generated-section {
    background: #353535;
    border-top-color: #444;
  }

  .generated-label {
    font-size: 11px;
    color: #888;
    margin-bottom: 6px;
  }

  .dark .generated-label {
    color: #999;
  }

  .generated-text {
    width: 100%;
    height: 100px;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 12px;
    font-family: monospace;
    resize: vertical;
    background: white;
    color: #333;
  }

  .dark .generated-text {
    background: #2d2d2d;
    border-color: #4d4d4d;
    color: #ddd;
  }

  .generated-text:focus {
    outline: none;
    border-color: #4A90D9;
  }

  /* Buttons */
  .btn {
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s;
    border: none;
  }

  .btn-cancel {
    background: #f0f0f0;
    color: #333;
  }

  .btn-cancel:hover {
    background: #e0e0e0;
  }

  .dark .btn-cancel {
    background: #444;
    color: #ccc;
  }

  .dark .btn-cancel:hover {
    background: #555;
  }

  .btn-save {
    background: #4A90D9;
    color: white;
  }

  .btn-save:hover {
    background: #357ABD;
  }

  .btn-save:disabled {
    background: #a0c4e8;
    cursor: not-allowed;
  }

  .dark .btn-save:disabled {
    background: #3a5a7a;
  }

  .btn-clear {
    flex: 1;
    background: #f0f0f0;
    color: #666;
  }

  .btn-clear:hover {
    background: #e0e0e0;
  }

  .dark .btn-clear {
    background: #444;
    color: #aaa;
  }

  .dark .btn-clear:hover {
    background: #555;
  }

  .btn-generate {
    flex: 2;
    background: #4A90D9;
    color: white;
  }

  .btn-generate:hover {
    background: #357ABD;
  }

  /* Toast */
  .toast {
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: #333;
    color: white;
    padding: 10px 20px;
    border-radius: 6px;
    font-size: 13px;
    z-index: 2147483647;
    animation: fadeInOut 2s ease-in-out;
  }

  .toast.dark {
    background: #555;
  }

  @keyframes fadeInOut {
    0% { opacity: 0; transform: translateX(-50%) translateY(20px); }
    15% { opacity: 1; transform: translateX(-50%) translateY(0); }
    85% { opacity: 1; transform: translateX(-50%) translateY(0); }
    100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
  }
`;
shadowRoot.appendChild(style);

mount(App, { target: container });
