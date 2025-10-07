export async function copyWithAutoClear(text: string, clearAfterMs = 15000): Promise<void> {
	await navigator.clipboard.writeText(text);
	window.setTimeout(async () => {
		try {
			// Attempt to clear clipboard by writing an empty string
			await navigator.clipboard.writeText('');
		} catch {
			// ignore if not permitted
		}
	}, clearAfterMs);
}


