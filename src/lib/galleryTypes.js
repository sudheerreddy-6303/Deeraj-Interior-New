// Types inside each room, used by the Gallery page filters and Admin → Gallery.
export const ROOM_TYPES = {
  bedroom: [['master', 'Master bedroom'], ['kids', 'Kids bedroom'], ['guest', 'Guest bedroom'], ['parents', 'Parents bedroom']],
  living: [['tv', 'TV units'], ['wall', 'Wall panelling'], ['ceiling', 'False ceilings'], ['pooja', 'Pooja units'], ['crockery', 'Crockery units']],
  kitchen: [['l', 'L-shaped'], ['u', 'U-shaped'], ['parallel', 'Parallel'], ['straight', 'Straight'], ['island', 'Island & breakfast counter']],
  wardrobe: [['sliding', 'Sliding'], ['hinged', 'Hinged'], ['walkin', 'Walk-in'], ['loft', 'With loft']]
};
export const typeLabel = (room, k) => ((ROOM_TYPES[room] || []).find((t) => t[0] === k) || [, ''])[1];
