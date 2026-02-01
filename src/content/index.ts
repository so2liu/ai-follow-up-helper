import { mount } from 'svelte';
import App from './App.svelte';

// Create Shadow DOM container
const hostElement = document.createElement('div');
hostElement.id = 'ai-follow-up-helper-root';
document.body.appendChild(hostElement);

const shadowRoot = hostElement.attachShadow({ mode: 'open' });

// Create container inside shadow DOM
const container = document.createElement('div');
container.id = 'ai-follow-up-helper-container';
shadowRoot.appendChild(container);

// Inject styles
const style = document.createElement('style');
style.textContent = `
  * {
    box-sizing: border-box;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  }

  .floating-button {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 2147483647;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: #4A90D9;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    transition: transform 0.15s, background 0.15s;
  }

  .floating-button:hover {
    background: #357ABD;
    transform: scale(1.1);
  }

  .floating-button svg {
    width: 24px;
    height: 24px;
    fill: white;
  }

  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 2147483647;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .modal {
    background: white;
    border-radius: 12px;
    padding: 20px;
    width: 90%;
    max-width: 500px;
    max-height: 80vh;
    overflow: auto;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
  }

  .modal-title {
    font-size: 18px;
    font-weight: 600;
    margin: 0 0 16px 0;
    color: #1a1a1a;
  }

  .selected-text-label {
    font-size: 12px;
    color: #666;
    margin-bottom: 6px;
  }

  .selected-text {
    background: #f5f5f5;
    border-radius: 8px;
    padding: 12px;
    font-size: 14px;
    color: #333;
    max-height: 150px;
    overflow-y: auto;
    white-space: pre-wrap;
    word-break: break-word;
    margin-bottom: 16px;
    border: 1px solid #e0e0e0;
  }

  .comment-label {
    font-size: 12px;
    color: #666;
    margin-bottom: 6px;
  }

  .comment-input {
    width: 100%;
    min-height: 100px;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 14px;
    resize: vertical;
    margin-bottom: 16px;
    font-family: inherit;
  }

  .comment-input:focus {
    outline: none;
    border-color: #4A90D9;
    box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.2);
  }

  .modal-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .btn {
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 14px;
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

  .toast {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #333;
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 2147483647;
    animation: fadeInOut 2s ease-in-out;
  }

  @keyframes fadeInOut {
    0% { opacity: 0; transform: translateX(-50%) translateY(20px); }
    15% { opacity: 1; transform: translateX(-50%) translateY(0); }
    85% { opacity: 1; transform: translateX(-50%) translateY(0); }
    100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
  }
`;
shadowRoot.appendChild(style);

// Mount Svelte app
mount(App, { target: container });
