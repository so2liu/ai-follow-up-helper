import type { FollowUpItem } from './types';

export type MessageType =
  | { type: 'GET_ITEMS' }
  | { type: 'ADD_ITEM'; item: FollowUpItem }
  | { type: 'DELETE_ITEM'; id: string }
  | { type: 'CLEAR_ALL' }
  | { type: 'TRIGGER_ADD_FOLLOW_UP' }
  | { type: 'GET_ITEM_COUNT' };

export type MessageResponse =
  | { type: 'ITEMS'; items: FollowUpItem[] }
  | { type: 'ITEM_COUNT'; count: number }
  | { type: 'SUCCESS' }
  | { type: 'ERROR'; error: string };

export function isGetItemsMessage(msg: unknown): msg is { type: 'GET_ITEMS' } {
  return typeof msg === 'object' && msg !== null && (msg as MessageType).type === 'GET_ITEMS';
}

export function isAddItemMessage(msg: unknown): msg is { type: 'ADD_ITEM'; item: FollowUpItem } {
  return typeof msg === 'object' && msg !== null && (msg as MessageType).type === 'ADD_ITEM';
}

export function isDeleteItemMessage(msg: unknown): msg is { type: 'DELETE_ITEM'; id: string } {
  return typeof msg === 'object' && msg !== null && (msg as MessageType).type === 'DELETE_ITEM';
}

export function isClearAllMessage(msg: unknown): msg is { type: 'CLEAR_ALL' } {
  return typeof msg === 'object' && msg !== null && (msg as MessageType).type === 'CLEAR_ALL';
}

export function isTriggerAddFollowUpMessage(msg: unknown): msg is { type: 'TRIGGER_ADD_FOLLOW_UP' } {
  return typeof msg === 'object' && msg !== null && (msg as MessageType).type === 'TRIGGER_ADD_FOLLOW_UP';
}

export function isGetItemCountMessage(msg: unknown): msg is { type: 'GET_ITEM_COUNT' } {
  return typeof msg === 'object' && msg !== null && (msg as MessageType).type === 'GET_ITEM_COUNT';
}
