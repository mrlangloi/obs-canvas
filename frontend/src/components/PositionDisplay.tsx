import useCardStore from "../store/useCardStore";
import { editCard } from "../sync/cardSync";

const PositionDisplay = ({ cardID }: { cardID: string | null }) => {
	// const socket = useSocket()

	// const cardsRef = useCardStore((state) => state.cardsRef)
	// const updateCard = useCardStore((state) => state.updateCard)

	/*
	 * shows the live drag position while this card is being dragged, otherwise
	 * the committed positoin. this replaces the old cardsRef + requestAnimationFrame
	 * loop, which read from a ref that stayed empty until a card was first edited
	 * (so it showed 0,0 and typing X reset Y to 0)
	 */
	const position = useCardStore((state) => {
		if (!cardID) return null;
		if (state.dragPreview?.id === cardID) return state.dragPreview.position;
		return state.cards[cardID]?.position ?? null;
	});

	// const inputX = useRef<HTMLInputElement>(null)
	// const inputY = useRef<HTMLInputElement>(null)

	// // continuously sync the displayed position with the actual position of the card
	// useEffect(() => {
	//     if (!cardID) return

	//     let frameID: number
	//     const sync = () => {
	//         const card = cardsRef.current?.[cardID]
	//         if (card && inputX.current && inputY.current) {
	//             const newX = card.position.x.toString()
	//             const newY = card.position.y.toString()

	//             // only update the value if it actually changed
	//             if (inputX.current.value !== newX)
	//                 inputX.current.value = newX

	//             if (inputY.current.value !== newY)
	//                 inputY.current.value = newY
	//         }
	//         frameID = requestAnimationFrame(sync)
	//     }

	//     frameID = requestAnimationFrame(sync)
	//     return () => cancelAnimationFrame(frameID)
	// }, [cardID, cardsRef])
	// // cardsRef needed in dependency array to ensure the latest reference is used

	if (!cardID || !position) return null;

	const handleInputChange = (axis: "x" | "y", value: string) => {
		// if (!cardID) return;
		const numValue = parseInt(value) || 0;
		// const currentCard = cardsRef.current?.[cardID];

		// const newPos =
		// 	axis === "x"
		// 		? { x: numValue, y: currentCard?.position.y || 0 }
		// 		: { x: currentCard?.position.x || 0, y: numValue };

		// updateCard(cardID, { position: newPos }, socket, true);

		editCard(
			cardID,
			{ position: { ...position, [axis]: numValue } },
			{ commit: true },
		);
	};

	return (
		<>
			(
			<input
				// ref={inputX}
				className="number-input"
				type="number"
				// defaultValue="0"
        value={position.x}
				onChange={(e) => handleInputChange("x", e.target.value)}
			/>
			,
			<input
				// ref={inputY}
				className="number-input"
				type="number"
				// defaultValue="0"
        value={position.y}
				onChange={(e) => handleInputChange("y", e.target.value)}
			/>
			)
		</>
	);
};

export default PositionDisplay;
