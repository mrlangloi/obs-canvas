import { create } from "zustand";
import type { CardItem, CardPatch, Position } from "../types/card";

/*
some typings:
    CardItem - defines what a single "Card" is

    Record<string, T> - an object with string keys and T values; i.e. a dictionary

    React.RefObject<T> - the official type for useRefs
    
    Partial<T> - allows updating specific fields without needing the entire item

    ----
    pure state only: no sockets in here
    networking lives in sync/cardSync.ts, which calls these actions.

    some typings:
      CardItem - defines what a single "Card" is
      CardPatch - a partial CardItem with only the fields that changed
      Record<string, T> - an objecct with string keys and T values; i.e., a dictionary
*/

interface CardState {
	cards: Record<string, CardItem>;
	activeCardID: string | null;
	// cardsRef: React.RefObject<Record<string, CardItem>>,

	// live position of the card being dragged by *this* client
	// kept separate from `cards` because dnd-kit applies its own transform
	// during the drag; writing the position into the card as well would
	// double the offset. cleared when the drag ends
	dragPreview: { id: string; position: Position } | null;

	// actions
	setCards: (cards: Record<string, CardItem>) => void;
	setActiveCardID: (id: string | null) => void;
	// updateCardDragOnly: (
	// 	id: string,
	// 	attributes: Partial<CardItem>,
	// 	socket: Socket,
	// ) => void;
	// updateCard: (
	// 	id: string,
	// 	attributes: Partial<CardItem>,
	// 	socket: Socket,
	// 	isFinal?: boolean,
	// ) => void;
	// handleRemoteCardUpdate: (updatedCard: CardItem) => void;
	setDragPreview: (preview: { id: string; position: Position } | null) => void;
	patchCard: (id: string, changes: CardPatch) => void;
}

// // limit the frequency of updates for better performance (~60fps)
// const throttledEmit = throttle((socket, card) => {
// 	socket.emit("card_update", card);
// }, 17); // ~60 updates per second

// const useCardStore = create<CardState>((set, get) => ({
// 	cards: {
// 		"1": {
// 			id: "1",
// 			visible: true,
// 			position: { x: 50, y: 50 },
// 			label: "New Item 1",
// 			text: "Item 1",
// 			url: "https://placehold.co/150x150",
// 			mediaType: "image",
// 		},
// 		"2": {
// 			id: "2",
// 			visible: true,
// 			position: { x: 200, y: 150 },
// 			label: "New Item 2",
// 			text: "",
// 			url: "https://placehold.co/150x150",
// 			mediaType: "image",
// 		},
// 		"3": {
// 			id: "3",
// 			visible: true,
// 			position: { x: 350, y: 250 },
// 			label: "New Item 3",
// 			text: "Item 3",
// 			url: "",
// 			mediaType: "empty",
// 		},
// 	},
const useCardStore = create<CardState>((set) => ({
	// filled from the server by cardSync on connect
	cards: {},
	activeCardID: null,
	// cardsRef: { current: {} },
	dragPreview: null,

	// setCards: (cards) =>
	// 	set({
	// 		cards: cards,
	// 		cardsRef: { current: cards },
	// 	}),
	setCards: (cards) => set({ cards }),

	setActiveCardID: (id) => set({ activeCardID: id }),

	// /*
	//   separate function for mouse-dragging updates.
	//   this separation is important to prevent conflicts
	//   between dnd-kit applying its own transform during
	//   dragging, resulting in a double-offset issue.
	//   also doesn't trigger re-renders, making it best for
	//   high-frequency updates like mouse-dragging
	// */
	// updateCardDragOnly: (id, attributes, socket) => {
	// 	const state = get();
	// 	const currentCard = state.cards[id];

	// 	// checks if the card exists before trying to update it
	// 	if (!currentCard) return;

	// 	const updatedCard = { ...currentCard, ...attributes };
	// 	state.cardsRef.current[id] = updatedCard;
	// 	throttledEmit(socket, updatedCard);
	// },

	setDragPreview: (preview) => set({ dragPreview: preview }),

	// merge only the given fields; untouched fields keep their value
	patchCard: (id, changes) =>
		set((state) => {
			const current = state.cards[id];
			if (!current) return state;

			return {
				cards: {
					...state.cards,
					[id]: { ...current, ...changes },
				},
			};
		}),

	// // centralized update function for control panel changes
	// // this function triggers re-renders, making it best for low-frequency updates
	// updateCard: (id, attributes, socket, isFinal = false) => {
	// 	const state = get();
	// 	const currentCard = state.cards[id];

	// 	if (!currentCard) return;

	// 	set((state) => ({
	// 		cards: {
	// 			...state.cards,
	// 			[id]: {
	// 				...state.cards[id],
	// 				...attributes,
	// 			},
	// 		},
	// 	}));

	// 	const updatedCard = get().cards[id];
	// 	state.cardsRef.current[id] = updatedCard;
	// 	if (isFinal) {
	// 		socket.emit("card_save", updatedCard);
	// 	} else {
	// 		throttledEmit(socket, updatedCard);
	// 	}
	// },

	// handleRemoteCardUpdate: (updatedCard: CardItem) => {
	// 	const { id } = updatedCard;

	// 	const state = get();
	// 	state.cardsRef.current[id] = updatedCard;

	// 	set((state) => ({
	// 		cards: {
	// 			...state.cards,
	// 			[id]: updatedCard,
	// 		},
	// 	}));
	// },
}));

export default useCardStore;
