export type ToastType = 'success' | 'error' | 'info';

export function showToast(message: string, type: ToastType = 'success'): void {
    window.dispatchEvent(
        new CustomEvent('agrisense:toast', {
            detail: { message, type },
        }),
    );
}

export function csrfToken(): string {
    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}
