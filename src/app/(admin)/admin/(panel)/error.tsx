'use client';

export default function Failed({ reset }: { error: Error; reset: () => void }) { return <><h1>Something went wrong</h1><p className="a-note">Nothing you saved is lost.</p><button type="button" className="a-btn" onClick={reset}>Try again</button></>; }
