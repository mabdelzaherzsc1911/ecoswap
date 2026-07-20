import { dismissSuggestedId } from './suggestedStorage';

/**
 * Handles clicks on suggested items:
 * - optionally dismiss the clicked suggested id (so it disappears later)
 * - navigate to the selected product page
 */
export function navigateFromSuggestedClick(
  _currentProductId,
  _suggestedList,
  clickedSuggestedId,
  navigate
) {
  if (clickedSuggestedId) {
    dismissSuggestedId(clickedSuggestedId);
  }

  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  if (typeof navigate === 'function' && clickedSuggestedId) {
    navigate(`/product/${clickedSuggestedId}`);
  }
}

