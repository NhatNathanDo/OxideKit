import { browser } from '$app/env';

const THEME_KEY = 'oxidekit:theme';

class ThemeStore {
	dark = $state(false);

	init() {
		if (!browser) return;
		this.dark = document.documentElement.classList.contains('dark');
	}

	toggle() {
		this.dark = !this.dark;
		if (browser) {
			document.documentElement.classList.toggle('dark', this.dark);
			try {
				localStorage.setItem(THEME_KEY, this.dark ? 'dark' : 'light');
			} catch {
				// ignore storage quota errors
			}
		}
	}
}

export const theme = new ThemeStore();
