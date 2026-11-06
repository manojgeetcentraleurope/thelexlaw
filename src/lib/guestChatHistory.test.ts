import { beforeEach, describe, expect, it } from 'vitest';
import { createGuestChat, deleteGuestChat, listGuestChats, loadGuestMessages, renameGuestChat, saveGuestMessage } from './guestChatHistory';

describe('private visitor chat history', () => {
  beforeEach(() => localStorage.clear());
  it('saves, reloads, renames and deletes a visitor conversation locally', () => {
    const id = createGuestChat('client', 'beginner', 'Tenant question');
    saveGuestMessage(id, 'user', 'Can my landlord evict me?');
    saveGuestMessage(id, 'assistant', 'Check the rental agreement.');
    expect(loadGuestMessages(id).map(message => message.role)).toEqual(['user', 'assistant']);
    renameGuestChat(id, 'Rental advice');
    expect(listGuestChats()[0].title).toBe('Rental advice');
    deleteGuestChat(id);
    expect(listGuestChats()).toEqual([]);
  });
  it('does not expose another browser’s local conversation', () => {
    const id = createGuestChat('client', 'beginner', 'Private question');
    saveGuestMessage(id, 'user', 'Private legal facts');
    localStorage.clear();
    expect(loadGuestMessages(id)).toEqual([]);
    expect(listGuestChats()).toEqual([]);
  });
});