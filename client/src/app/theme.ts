// tw-colors resolves the closest theme class. Never leave both on <html>.
export function syncDocumentTheme(classes: Pick<DOMTokenList, "toggle">, dark: boolean): void {
  classes.toggle("dark", dark);
  classes.toggle("light", !dark);
}
