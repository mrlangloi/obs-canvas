import type { Socket } from "socket.io-client";
import useCardStore from "../store/useCardStore";
import type { CardField, CardItem, CardPatch } from "../types/card";

/**
 * real-time card sync, modelled on how Figma's multiplayer works:
 * - the server holds the authoritative copy of every card
 * - clients send *patches* (only the fields that changed), never whole cards,
 * so two people editing different fields of the same card don't conflict with
 * each other
 * - local edits apply immediately (optimistic), then go to the server
 * - while this client has an unacknowledged change to a field, incoming
 * remote values for that field are ignored. this stops a slider or
 * drag from snapping back mid-interaction, and makes every client end
 * up with whatever the server applied last
 */

// network rate for live updates (dragging, sliders). rendering stays 60fps locally
const SEND_INTERVAL_MS = 40; // ~25 updates per second

interface PatchMessage {
	id: string;
	changes: CardPatch;
	commit: boolean;
}

let socket: Socket | null = null;

// changes waiting for the next send, merged per card so nothing is dropped
const queued = new Map<string, CardPatch>();
const queuedCommits = new Set<string>();

// how many sent-but-unacknowledged patches touch each field of the card
const inFlight = new Map<string, Map<CardField, number>>();

let timer: ReturnType<typeof setTimeout> | null = null;

const fieldsOf = (changes: CardPatch) => Object.keys(changes) as CardField[];

// true if this client has a local change to the field that the server hasn't confirmed yet
const isPending = (id: string, field: CardField) =>
	queued.get(id)?.[field] !== undefined ||
	(inFlight.get(id)?.get(field) ?? 0) > 0;

// drop the fields this client is still editing, so remote values can't overwrite them
const withoutPending = (id: string, changes: CardPatch): CardPatch => {
	const kept: CardPatch = {};
	for (const field of fieldsOf(changes)) {
		if (!isPending(id, field))
			(kept as Record<string, unknown>)[field] = changes[field];
	}
	return kept;
};

const markInFlight = (id: string, fields: CardField[], delta: 1 | -1) => {
	let counts = inFlight.get(id);
	if (!counts) {
		counts = new Map();
		inFlight.set(id, counts);
	}

	for (const field of fields) {
		const next = (counts.get(field) ?? 0) + delta;
		if (next > 0) counts.set(field, next);
		else counts.delete(field);
	}

	if (counts.size === 0) inFlight.delete(id);
};

const flush = () => {
	if (!socket) return;

	for (const [id, changes] of queued) {
		const fields = fieldsOf(changes);
		const message: PatchMessage = {
			id,
			changes,
			commit: queuedCommits.has(id),
		};

		markInFlight(id, fields, 1);
		// socket.io bufffers emits while disconnected and sends them on reconnect,
		// so the ack still arrives eventually
		socket.emit("card_patch", message, () => markInFlight(id, fields, -1));
	}

	queued.clear();
	queuedCommits.clear();
};

// throttle: send immediately, then at most once per interval while changes keep coming
const scheduleFlush = () => {
	if (timer) return;

	flush();

	timer = setTimeout(function tick() {
		if (queued.size > 0) {
			flush();
			timer = setTimeout(tick, SEND_INTERVAL_MS);
		} else {
			timer = null;
		}
	}, SEND_INTERVAL_MS);
};

/**
 * queue a patch for the server without changing local state.
 * used directly while dragging, where the local position is shown by dnd-kit instead
 * commit: true sends right away and marks the end of an interaction
 */
export const sendPatch = (
	id: string,
	changes: CardPatch,
	{ commit = false } = {},
) => {
	queued.set(id, { ...queued.get(id), ...changes });

	if (commit) {
		queuedCommits.add(id);
		flush();
	} else {
		scheduleFlush();
	}
};

// apply a change locally and send it: the normal way components edit a card
export const editCard = (
	id: string,
	changes: CardPatch,
	options?: { commit?: boolean },
) => {
	useCardStore.getState().patchCard(id, changes);
	sendPatch(id, changes, options);
};

// wire up the socket. returns a cleanup function for useEffect
export const initCardSync = (s: Socket) => {
	socket = s;

	const onRemotePatch = ({ id, changes }: PatchMessage) => {
		const accepted = withoutPending(id, changes);
		if (Object.keys(accepted).length > 0)
			useCardStore.getState().patchCard(id, accepted);
	};

	// fetch the full canvas from the server, keeping any fields this client is mid-edit on
	const requestSnapshot = () => {
		s.emit("cards_sync", {}, (serverCards: CardItem[]) => {
			const local = useCardStore.getState().cards;
			const next: Record<string, CardItem> = {};

			for (const card of serverCards) {
				const localCard = local[card.id];
				next[card.id] = localCard
					? { ...localCard, ...withoutPending(card.id, card), id: card.id }
					: card;
			}
			useCardStore.getState().setCards(next);
		});
	};

	s.on("card_patched", onRemotePatch);
	s.on("connect", requestSnapshot);
	if (s.connected) requestSnapshot();

	return () => {
		s.off("card_patched", onRemotePatch);
		s.off("connect", requestSnapshot);
		if (socket === s) socket = null;
	};
};
