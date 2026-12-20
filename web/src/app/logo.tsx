// Same mark as app/icon.svg (the favicon), inline so it scales with the text.
export function Logo({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 32 32" className={className} aria-hidden>
			<defs>
				<linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#a197ff" />
					<stop offset="1" stopColor="#5a48f5" />
				</linearGradient>
			</defs>
			<rect width="32" height="32" rx="8" fill="url(#logo-bg)" />
			<circle
				cx="16"
				cy="16"
				r="8.5"
				fill="none"
				stroke="#fff"
				strokeOpacity=".4"
				strokeWidth="2.5"
			/>
			<path
				d="M16 7.5a8.5 8.5 0 0 1 8.5 8.5"
				fill="none"
				stroke="#fff"
				strokeWidth="2.5"
				strokeLinecap="round"
			/>
			<circle cx="16" cy="16" r="3.5" fill="#fff" />
		</svg>
	);
}
