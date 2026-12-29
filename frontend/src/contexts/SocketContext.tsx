// SocketContext.tsx
import {
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { io, Socket } from "socket.io-client";

const SocketContext = createContext<Socket | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
	// useRef ensures the socket instance is stable across re-renders
	// const socket = useRef(io(import.meta.env.VITE_SOCKET_URL, {
	const [socket] = useState(() =>
		io(import.meta.env.VITE_SOCKET_URL, {
			path: "/socket.io",
			transports: ["websocket"],
			upgrade: false,
			secure: true,
			reconnection: true,
			reconnectionAttempts: 5,
			reconnectionDelay: 2000,
			autoConnect: false, // connected in the effect below so it can also be closed on unmount
		}),
	);

	useEffect(() => {
		// const s = socket.current

		const onConnect = () => {
			console.log("Connected to Socket.IO server with ID:", socket.id);
			socket.emit("send_ping", "Hello from frontend!");
		};

		socket.on("connect", onConnect);
		socket.connect();

		// if (s.connected) {
		//     onConnect()
		// }

		return () => {
			socket.off("connect", onConnect);
			socket.disconnect();
		};
	}, [socket]);

	return (
		<SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
	);
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => {
	const context = useContext(SocketContext);

	if (context === undefined)
		throw new Error("useSocket must be used within SocketProvider");

	return context;
};
