import {
	DndContext,
	type DragCancelEvent,
	type DragEndEvent,
	type DragMoveEvent,
} from "@dnd-kit/core";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import { useEffect } from "react";
import { useShallow } from "zustand/shallow";
import { useSocket } from "../contexts/SocketContext";
import useCardStore from "../store/useCardStore";
import "./Canvas.modules.css";
import Card from "./Card";
import TwitchEmbed from "./TwitchEmbed";
import { editCard, initCardSync, sendPatch } from "../sync/cardSync";

// committed position + how far the pointer has moved since the drag started
// rounded because the server stores whole pixels
const draggedPosition = (id: string, delta: { x: number; y: number }) => {
	const card = useCardStore.getState().cards[id];
	if (!card) return null;

	return {
		x: Math.round(card.position.x + delta.x),
		y: Math.round(card.position.y + delta.y),
	};
};

/**
 * these handlers read the store with getState() at call time instead of
 * closing over values from render, so they are never stale (the old
 * useCallback versions missed cards added after the first render)
 */

// during a drag: show the live position in the control panel and stream it to
// other clients. local state is left alone because dnd-kit is moving the element
const handleDragMove = ({ active, delta }: DragMoveEvent) => {
	const id = active.id.toString();
	const position = draggedPosition(id, delta);
	if (!position) return;

	useCardStore.getState().setDragPreview({ id, position });
	sendPatch(id, { position });
};

// drag released: commit the final position locally and on the server
const handleDragEnd = ({ active, delta }: DragEndEvent) => {
	const id = active.id.toString();
	useCardStore.getState().setDragPreview(null);

	if (delta.x === 0 && delta.y === 0) return;

	const position = draggedPosition(id, delta);
	if (position) editCard(id, { position }, { commit: true });
};

// drag cancelled (e.g., Escape): other clients saw it move, so send it back to where it started
const handleDragCancel = ({ active }: DragCancelEvent) => {
	const id = active.id.toString();
	useCardStore.getState().setDragPreview(null);

	const card = useCardStore.getState().cards[id];
	if (card) sendPatch(id, { position: card.position }, { commit: true });
};

const Canvas = () => {
	const socket = useSocket();
	const cardIDs = useCardStore(useShallow((state) => Object.keys(state.cards)));
	// const handleRemoteCardUpdate = useCardStore(
	// 	(state) => state.handleRemoteCardUpdate,
	// );
	// const updateCardDragOnly = useCardStore((state) => state.updateCardDragOnly);
	// const updateCard = useCardStore((state) => state.updateCard);

	// // listen for real-time card updates from the server
	// useEffect(() => {
	// 	socket.on("card_updated", handleRemoteCardUpdate);

	// 	return () => {
	// 		socket.off("card_updated", handleRemoteCardUpdate);
	// 	};
	// }, [socket, handleRemoteCardUpdate]);

	// // handle the movement of cards during mouse-dragging
	// const handleDragMove = useCallback(
	// 	(event: DragMoveEvent) => {
	// 		const { active, delta } = event;
	// 		const id = active.id.toString();

	// 		// find the card being dragged
	// 		const currentCard = cardIDs.includes(id)
	// 			? useCardStore.getState().cards[id]
	// 			: null;

	// 		if (currentCard) {
	// 			// emit the movement to other clients
	// 			updateCardDragOnly(
	// 				id,
	// 				{
	// 					position: {
	// 						x: currentCard.position.x + delta.x,
	// 						y: currentCard.position.y + delta.y,
	// 					},
	// 				},
	// 				socket,
	// 			);
	// 		}
	// 	},
	// 	[updateCardDragOnly, socket],
	// );

	// // handle the end of dragging to save the final position to the database
	// const handleDragEnd = useCallback(
	// 	(event: DragEndEvent) => {
	// 		const { active, delta } = event;

	// 		// if there was no movement, do nothing
	// 		if (delta.x === 0 && delta.y === 0) return;

	// 		// find the card being dragged
	// 		const id = active.id.toString();
	// 		const currentCard = cardIDs.includes(id)
	// 			? useCardStore.getState().cards[id]
	// 			: null;

	// 		if (currentCard) {
	// 			// emit the movement to other clients
	// 			updateCard(
	// 				id,
	// 				{
	// 					position: {
	// 						x: currentCard.position.x + delta.x,
	// 						y: currentCard.position.y + delta.y,
	// 					},
	// 				},
	// 				socket,
	// 				true,
	// 			); // true indicates this is the final update after dragging ends
	// 		}
	// 	},
	// 	[updateCard, socket],
	// );

	// start real-time sync: loads the canvas from the server and listens for remote patches
	useEffect(() => initCardSync(socket), [socket]);

	return (
		<main className="main-canvas">
			<DndContext
				modifiers={[restrictToParentElement]}
				onDragMove={handleDragMove}
				onDragEnd={handleDragEnd}
				onDragCancel={handleDragCancel}
			>
				{cardIDs.map((id, index) => (
					<Card key={id} id={id} index={index} />
				))}
			</DndContext>

			{/* TwitchEmbed */}
			<TwitchEmbed />
		</main>
	);
};

export default Canvas;
