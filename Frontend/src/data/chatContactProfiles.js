import { getListingCardById } from './productCatalog';

/**
 * Profile presets for chat thread ids — used at `/profile/:contactId`.
 */
export const CHAT_CONTACT_PROFILES = {
  '1': {
    userName: 'Alex M.',
    fullName: 'Alex M.',
    avatarSrc:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=faces',
    location: 'Zamalek, Cairo',
    joinedDate: 'Mar 2023',
    bio: 'Into audio gear and clean swaps. Happy to meet in person for trades.',
    items: [getListingCardById('1')].filter(Boolean),
  },
  '2': {
    userName: 'Sara K.',
    fullName: 'Sara K.',
    avatarSrc:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=faces',
    location: 'Heliopolis, Cairo',
    joinedDate: 'Jun 2023',
    bio: 'Fashion and accessories — prefer like-new items and quick replies.',
    items: [getListingCardById('2')].filter(Boolean),
  },
  '3': {
    userName: 'Omar H.',
    fullName: 'Omar H.',
    avatarSrc:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&crop=faces',
    location: 'Nasr City, Cairo',
    joinedDate: 'Nov 2022',
    bio: 'Tech and gadgets. Always inspect before swapping.',
    items: [getListingCardById('s1')].filter(Boolean),
  },
  '4': {
    userName: 'Layla R.',
    fullName: 'Layla R.',
    avatarSrc:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop&crop=faces',
    location: 'New Cairo',
    joinedDate: 'Jan 2024',
    bio: 'Home and lifestyle items — eco-minded swaps only.',
    items: [getListingCardById('s4')].filter(Boolean),
  },
};
