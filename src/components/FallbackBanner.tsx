interface FallbackBannerProps {
  visible: boolean;
}

export function FallbackBanner({ visible }: FallbackBannerProps) {
  if (!visible) return null;
  return (
    <div className="banner banner-warn" role="status" aria-live="polite">
      Fallback mode (AI unavailable) — tutoring limits remain enforced.
    </div>
  );
}
